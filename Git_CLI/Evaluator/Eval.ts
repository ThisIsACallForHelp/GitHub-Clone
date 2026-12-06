import {ASTNode} from '../Parser/Nodes/ASTNode.ts';
import {SimpleCommandNode} from '../Parser/Nodes/SimpleCommandNode.ts';
import {PipelineNode} from '../Parser/Nodes/PipelineNode.ts'
import { spawnSync } from 'node:child_process';
import { IfNode } from '../Parser/Nodes/IfNode.ts';
import { CommandListNode } from '../Parser/Nodes/CommandListNode.ts';
import * as fs from "node:fs"
import { ProgramNode } from '../Parser/Nodes/ProgramNode.ts';
import { AssignmentNode } from '../Parser/Nodes/AssignmentNode.ts';
import { Tokens } from '../Lexer/LexerTokens.ts';
import type { Expander } from '../Expander/Expander.ts';
import type { Environment } from '../Environment/Env.ts';
import  { LogicalExpressionNode } from '../Parser/Nodes/LogicalExpressionNode.ts';
import  { WhileNode } from '../Parser/Nodes/WhileNode.ts';
import  { ForNode } from '../Parser/Nodes/ForNode.ts';
import  { UntilNode } from '../Parser/Nodes/UntilNode.ts';
import  { CaseNode } from '../Parser/Nodes/CaseNode.ts';
import { SubshellNode } from '../Parser/Nodes/SubshellNode.ts';
import { CommandGroupNode } from '../Parser/Nodes/CommandGroupNode.ts';
import { FunctionNode } from '../Parser/Nodes/FunctionNode.ts';
import { HereDocNode } from '../Parser/Nodes/HereDocNode.ts';
import { RedirectionsNode } from '../Parser/Nodes/RedirectionsNode.ts';
import { exit } from 'node:process';
import { Buffer } from 'buffer'
export class Evaluator
{
    constructor(private expander: Expander, private environment: Environment){ }
    public visitCommandNode(node: CommandListNode, captureOutput: boolean){
        if(captureOutput) { 
            let outputs : String[] = [];
            for(let command of node.commands){
                const res = this.evaluate(command, captureOutput);
                if(typeof res === "string" && res.length > 0){
                    outputs.push(res);
                }
            }
            return outputs.join("");
        }
        let lastExitCode : number = 0;
        for(const cmd of node.commands){
            lastExitCode = this.evaluate(cmd, captureOutput) as number;
            this.environment.setExitCode(lastExitCode);
        }
        return lastExitCode
    }
    public visitProgramNode(program: ProgramNode, captureOutput : boolean){
        return this.visitCommandNode(program.code, captureOutput);
    }
    public visitAssignmentNode(assignmentNode : AssignmentNode, captureOutput : boolean){
        let varName = assignmentNode.variableName;
        let expandedValue = this.expander.ExpandArgs([assignmentNode.expression]);
        const nextVal = expandedValue[0] ?? "";
        if(assignmentNode.AssignmentType === Tokens.PLUS_EQUALS){
            const prev = this.environment.getVariable(varName)?.value ?? "";
            this.environment.setVariable(varName, prev + nextVal);
        }
        else{
            this.environment.setVariable(varName, nextVal);
        }
        return (captureOutput ? "" : 0);
    }     
    public visitLogicalExpression(node: LogicalExpressionNode, captureOutput : boolean){
        const leftEvaluationCode = this.evaluate(node.left);
        if(leftEvaluationCode !== 0 && node.operator === Tokens.AND) { return leftEvaluationCode as number;}
        if(leftEvaluationCode === 0 && node.operator === Tokens.OR) { return leftEvaluationCode as number;}
        const rightEvaluationCode = this.evaluate(node.right);
        if(captureOutput) { this.environment.setExitCode(rightEvaluationCode as number);}
        return rightEvaluationCode as number;
    }  
    private visitSimpleCommandNode(node: SimpleCommandNode, captureOutput : boolean) 
    {
        for (const assignment of node.assignments) {
            this.visitAssignmentNode(assignment, captureOutput);
        }
        const commandName = node.commandName?.astToken.TokenValue;
        if(!commandName){
            this.environment.setExitCode(0);
            return {stdout: Buffer.alloc(0), status: 0} 
        }
        let processArgs : string[] = node.args.flatMap(arg => this.expander.ExpandArgs(arg.parts));
        const func = this.environment.getFunction(node.commandName!.astToken.TokenValue);
        if(func){
            let exitCode : String[] = [];
            try{
                this.environment.pushScope();
                this.environment.setPositional(processArgs);
                exitCode.push(this.evaluate(func, captureOutput));
            }
            finally{
                this.environment.popScope();
            }
            if(captureOutput) {
                this.environment.setExitCode(0);
                return { stdout: Buffer.from(String(exitCode)), status: 0} 
            };
            const status = Number(exitCode[0]) || 0;
            this.environment.setExitCode(status);
            return {status};
        }
        let stdin: any = 'inherit';
        let stdout: any = captureOutput ? 'pipe' : 'inherit';
        let stderr: any = 'inherit';
        let pushedFiles = [];
        if(node.redirectors){
            for(let redir of node.redirectors){
                let [filename] = this.expander.ExpandArgs([redir.target]);
                if(redir.operator === Tokens.REDIRECT_OUT){
                    const fd = fs.openSync(filename!, 'w');
                    stdout = fd;
                    pushedFiles.push(fd);
                }
                else if(redir.operator === Tokens.REDIRECT_APPEND){
                    const fd = fs.openSync(filename!, 'a');
                    stdout = fd;
                    pushedFiles.push(fd);
                }
                else if(redir.operator === Tokens.REDIRECT_IN){
                    const fd = fs.openSync(filename!, 'r');
                    stdin = fd;
                    pushedFiles.push(fd);
                }
            }
        }
        try{
            const res =  spawnSync(node.commandName!.astToken.TokenValue,processArgs,
                            {
                                stdio: [stdin, stdout, stderr],
                                shell: true,
                                timeout: 10000
                            });
            this.environment.setExitCode(res.status ?? 1);
            return res
        }
        finally{
            for(let f of pushedFiles){
                fs.closeSync(f);
            }
        }
    }
    private visitPipelineNode(node: PipelineNode, captureOutput : boolean) 
    { 
        if(node.commands.commands.length === 1) { return this.evaluate(node.commands.commands[0]!, captureOutput);}
        let temp = undefined;
        for(const command of node.commands.commands)
        {
            if(command instanceof SimpleCommandNode)
            {
                const simple = command as SimpleCommandNode;
                const argStrings: string[] = simple.args.flatMap(arg => this.expander.ExpandArgs(arg.parts));
                const res : any= spawnSync(simple.commandName!.astToken.TokenValue, argStrings, {input: temp});
                temp = res.stdout;
            }
        }
        if(captureOutput) { 
            return temp?.toString() ?? "";
        }
    }
    private visitIfNode(node: IfNode, captureOutput : boolean) : any
    {
        const conditionResult = this.evaluate(node.condition);
        if (conditionResult === 0)
        {
            return this.evaluate(node.thenBody, captureOutput);
        }
        else if(node.elseChain instanceof IfNode){
            return this.visitIfNode(node.elseChain, captureOutput);
        }
        else if (node.elseChain instanceof CommandListNode){
            return this.evaluate(node.elseChain, captureOutput);
        }
        return (captureOutput) ? "" : 0;
    }

    private visitWhileNode(node: WhileNode, captureOutput : boolean){
        let lastExitCode = 0;
        while(this.evaluate(node.condition!) === 0){
            lastExitCode = this.evaluate(node.loopBody!) as number;
        }
        return lastExitCode;
    }

    private visitForNode(node: ForNode, captureOutput : boolean){
        let lastExitCode = 0;
        if(node.initVars){
            this.evaluate(node.initVars!)
        }
        while(node.condition ? this.evaluate(node.condition!) === 0 : true){
            lastExitCode = this.evaluate(node.loopBody!) as number;
            if(node.manipVars){
                this.evaluate(node.manipVars!);
            }
        }
        return lastExitCode;
    }

    private visitUntilNode(node: UntilNode, captureOutput : boolean){
        let lastExitCode = 0;
        while(this.evaluate(node.condition!) !== 0){
            lastExitCode = this.evaluate(node.loopBody!) as number;
        }
        return lastExitCode;
    }

    private visitCaseNode(node: CaseNode, captureOutput : boolean){
        if(!node.node) { return (captureOutput) ? "" : 0;}
        const [targetValue] = this.expander.ExpandArgs([node.testedExpression]);
        for(const arm of node.node!){
            for(const pattern of arm.patterns){
                if(pattern === "*" || pattern === targetValue){
                    return this.evaluate(arm.body, captureOutput);
                }
            }
        }
        return (captureOutput) ? "" : 0;
    }

    private visitSubshellNode(node: SubshellNode, captureOutput : boolean){
        let exitCode = captureOutput ? "" : 0;
        const snap = this.environment.snapshot();
        try{

            exitCode = this.visitCommandNode(node.shellCommands, captureOutput);
        }
        finally{
            this.environment.restore(snap);
        }
        return exitCode;
    }

    private visitCommandGroupNode(node: CommandGroupNode, captureOutput : boolean){
        return this.visitCommandNode(node.commands, captureOutput);
    }

    private visitFunctionNode(node: FunctionNode, captureOutput : boolean){
        if(node.funcName){
            this.environment.pushFunction(node.funcName!, node.funcBody!);
        }
        return 0;
            
    }

    private visitHereDocNode(node: HereDocNode, captureOutput : boolean){
        if(node.command instanceof SimpleCommandNode){
            const args = node.command.args.flatMap(arg => this.expander.ExpandArgs(arg.parts));
            const res = spawnSync(node.command.commandName!.astToken.TokenValue, args,
                                {
                                    input: node.hereDocContent,
                                    stdio: ['pipe', 'inherit', 'inherit']
                                });
            return res.status ?? 0;
        }
        return 0;
    }

    public evaluate(node: ASTNode, captureOutput: boolean = false) : any
    {
        if(node instanceof SimpleCommandNode)
        {
            let visitedNodeResponse = this.visitSimpleCommandNode(node, captureOutput);
            if(captureOutput){
                return visitedNodeResponse?.stdout?.toString() ?? "";
            }
            return visitedNodeResponse?.status ?? 1;
        }
        else if (node instanceof PipelineNode) { return this.visitPipelineNode(node, captureOutput) ?? (captureOutput ? "" : 1); }
        else if (node instanceof IfNode){  return this.visitIfNode(node, captureOutput) ?? (captureOutput ? "" : 1); }
        else if(node instanceof ProgramNode){ return this.visitProgramNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof HereDocNode) { return this.visitHereDocNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof FunctionNode) { return this.visitFunctionNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof AssignmentNode) { return this.visitAssignmentNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof SubshellNode) { return this.visitSubshellNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof CommandGroupNode)  { return this.visitCommandGroupNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof CommandListNode) { return this.visitCommandNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof WhileNode) { return this.visitWhileNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof ForNode) { return this.visitForNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof UntilNode) { return this.visitUntilNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof CaseNode) { return this.visitCaseNode(node, captureOutput) ?? (captureOutput ? "" : 1);}
        else if(node instanceof LogicalExpressionNode) { return this.visitLogicalExpression(node, captureOutput) as number ?? (captureOutput ? "" : 1);}
        return 0;
    }
}