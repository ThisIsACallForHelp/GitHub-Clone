import { Tokens } from '../Lexer/LexerTokens.ts';
const DEFAULT_HOME_PATH : string = "/home/user";
import { Environment } from '../Environment/Env.ts';
import { VariableBracedNode } from '../Parser/Nodes/VariableBracedNode.ts';
import { VariableNode } from '../Parser/Nodes/VariableNode.ts';
import { Expression } from '../Parser/Nodes/Expression.ts';
import { ArithmeticNode } from '../Parser/Nodes/ArithmeticNode.ts';
import * as fs from "node:fs"
import { WordNode } from '../Parser/Nodes/WordNode.ts';
import { Evaluator } from '../Evaluator/Eval.ts';
import { CommandSubNode } from '../Parser/Nodes/CommandSubNode.ts';
import { TokenModel } from '../Lexer/TokenModel.ts';
import { StringNode } from '../Parser/Nodes/StringNode.ts';
import { Parser } from '../Parser/Parser.ts';
import { Lexer } from '../Lexer/Lexer.ts';
export class Expander
{
    constructor(private env: Environment, private evaluator: Evaluator){ }
    public IsDigit(char: string) : boolean{
        return char>='0'&&char<='9';
        
    }
    public IsChar(char: string) : boolean{
        return (char>='a' && char<= 'z') || (char>='A' && char<='Z') || char === '_';
    }
    public GlobToRegex(pattern: string) : RegExp{
        let regexStr = "";
        for(let char of pattern){
            if(char === '*'){ regexStr += ".*"; }
            else if(char === '?') { regexStr += ".";}
            else if(".+^${}()|[]\\".includes(char)) { regexStr += "\\" + char;}
            else { regexStr += char;}
        }
        return new RegExp("^" + regexStr + "$");
    }
    public CalcExpression(leftSide : number, operator : string, rightSide : number) : number{
        let result : number = 0;
        if(operator === '+') { result = leftSide + rightSide}
        else if(operator === '-') { result = leftSide - rightSide}
        else if(operator === '*') { result = leftSide * rightSide}
        else if(operator === '/') { result = leftSide / rightSide}
        else if(operator === '%') { result = leftSide % rightSide}
        return result;
    }
    public MathEvaluator(mathExpression : string) : number{
        let numberStack : number[] = [];
        let operatorStack : string[] = [];
        let validOpeators = ['-', '+', '*', '/', '%'];
        let operationOrder = [['+','-'], ['*','/', '%'], ['u-'], ['(', ')']];
        let expectValue = true;
        const applyOp = (op: string) => {
            if (op === 'u-') {
                numberStack.push(-numberStack.pop()!);
                return;
            }
            const rightSide = numberStack.pop()!;
            const leftSide = numberStack.pop()!;
            numberStack.push(this.CalcExpression(leftSide, op, rightSide));
        }
        for(let i =0; i < mathExpression.length; i++){
            if(mathExpression.charAt(i) === ' ') { continue;}
            if (mathExpression.charAt(i) === '-' && expectValue) {
                operatorStack.push('u-');
                continue;
            }
            if(validOpeators.includes(mathExpression.charAt(i)) || mathExpression.charAt(i) === '('){
                let currentTop = operatorStack[operatorStack.length - 1] || undefined;
                let upcomingOperation = mathExpression.charAt(i);
                while(operatorStack.length > 0){
                    let top = operatorStack[operatorStack.length - 1]!;
                    if(top === '('){
                        break;
                    }
                    let TopOperationIndex = operationOrder.findIndex(group => group.includes(top));
                    let upcomingOperationIndex = operationOrder.findIndex(group => group.includes(upcomingOperation));
                    if(TopOperationIndex < upcomingOperationIndex){
                        break;
                    }
                    applyOp(operatorStack.pop()!);
                }
                operatorStack.push(upcomingOperation);
                expectValue = true;
            }
            else if (mathExpression.charAt(i) === '$') {
            i++;
            while (mathExpression.charAt(i) === ' ') { i++; }
            let varName = "";
            if (this.IsDigit(mathExpression.charAt(i))) {
                while (this.IsDigit(mathExpression.charAt(i))) {
                    varName += mathExpression.charAt(i);
                    i++;
                }
            } else if (this.IsChar(mathExpression.charAt(i))) {
                while (this.IsChar(mathExpression.charAt(i)) ||
                this.IsDigit(mathExpression.charAt(i))) {
                    varName += mathExpression.charAt(i);
                    i++;
                }
            } else if (['?', '#',
            '$'].includes(mathExpression.charAt(i))) {
                varName = mathExpression.charAt(i);
                i++;
            }
            i--;
            let expandedVar: number =
            +(this.env.getVariable(varName)?.value ?? 0) || 0;
            numberStack.push(expandedVar);
            expectValue = false;
        }
            else if(this.IsChar(mathExpression.charAt(i))){
                let varName : string = "";
                while(this.IsChar(mathExpression.charAt(i))){
                    varName += mathExpression.charAt(i);
                    i++;
                }
                i--;
                let expandedVar : number = +(this.env.getVariable(varName)?.value ?? 0) || 0;
                numberStack.push(expandedVar);
                expectValue = false;
            }
            else if(this.IsDigit(mathExpression.charAt(i))){
                let numberStr : number = 0;
                while(this.IsDigit(mathExpression.charAt(i))){
                    numberStr *= 10;
                    numberStr += +mathExpression.charAt(i);
                    i++;
                }
                i--;
                expectValue = false;
                numberStack.push(numberStr);
            }
            else if(mathExpression.charAt(i) === ')'){
                expectValue = false;
                let operator = '';
                let numberTop : number = 0;
                let secondNum : number = 0;
                while(operatorStack[operatorStack.length - 1] !== '('){
                    applyOp(operatorStack.pop()!);
                }
                operatorStack.pop();
                expectValue = false;
            }
        }
        while(operatorStack.length !== 0){
            applyOp(operatorStack.pop()!);
        }
        return numberStack.pop()!;
    }
    public ExpandArithmetic(parts : Expression[]){
        for(let i =0; i < parts.length;i++){
            const currToken = parts[i];
            if(currToken instanceof ArithmeticNode){
                let rawString = currToken.innerExp;
                let calculatedNum = this.MathEvaluator(rawString.astToken.TokenValue);
                let calculated = calculatedNum.toString();
                parts[i] = new Expression(new TokenModel(Tokens.NUMBER, calculated,
                     parts[i]?.astToken.StartingPosition, parts[i]?.astToken.tokenLine!));
            }
        }
        return parts;
    }
    public SplitWord(words : (string | Expression)[]){
        let splitTokenArray : (string | Expression)[] = []
        let IFSVar = this.env.getVariable("IFS");
        if (IFSVar && IFSVar.value === "") {
            return words;
        }
        let IFS = IFSVar?.value || " \t\n";
        let escapedIFS = IFS.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        for(let i = 0; i < words.length; i++){
            const currWord = words[i];
            if(currWord instanceof WordNode && currWord.astToken.TokenType === Tokens.EXPANDED_WORD){
                let rawString = currWord.raw;
                let splitStrings : string[] = rawString!.split(new RegExp(`[${escapedIFS}]`));
                for(let split of splitStrings){
                    if(split){
                        splitTokenArray.push(new WordNode(new TokenModel(Tokens.WORD, split,
                        currWord.astToken.StartingPosition ,currWord.astToken.tokenLine), split));
                    }
                }
            } else {
                splitTokenArray.push(currWord!);
            }
        }
        return splitTokenArray;
    }
    public RemoveQuotes(words: string[]){
        let unquotedArray : string[] = [];
        for(let word of words){
            let inSingleQuotes = false, inDoubleQuotes = false, isPreviousSlash = false;
            let strippedWord : string = "";
            for(let char of word){
                if(isPreviousSlash){
                    strippedWord += char;
                    isPreviousSlash = !isPreviousSlash;
                    continue;
                }
                else if((char === "\'" && inDoubleQuotes) || (char === "\"" && inSingleQuotes)){
                    strippedWord += char;
                    continue;
                }
                else if(char === "\"" && !inSingleQuotes){
                    inDoubleQuotes = !inDoubleQuotes;
                    continue;
                }
                else if(char === "\'" && !inDoubleQuotes){
                    inSingleQuotes = !inSingleQuotes;
                    continue;
                }
                else if(char === "\\" && !inSingleQuotes){
                    isPreviousSlash = !isPreviousSlash;
                    continue;
                }
                else{
                    strippedWord += char;
                }
            }
            unquotedArray.push(strippedWord);
        }
        return unquotedArray;
    }
    public FileExpander(words : string[]){
        let expandedPaths : string[] = [];
        for(let word of words){
            if(!word.includes("*") && !word.includes("?")){
                expandedPaths.push(word);
                continue;
            }
            let regex = this.GlobToRegex(word);
            let files = fs.readdirSync(process.cwd());
            let matched : string[] = files.filter(file => regex.test(file)).sort();
            
            if (matched.length === 0) {
                expandedPaths.push(word);
            } else {
                expandedPaths.push(...matched);
            }
        }
        return expandedPaths;
    }
    public VariableExpander(parts : Expression[]){
        let expandedVars : Expression[] = [];
        for(let i = 0; i < parts.length; i++){
            const currToken = parts[i];
            if (currToken instanceof VariableBracedNode) {
                const varName = currToken.name;
                const val = this.env.getVariable(varName)?.value;
                const isSet = val !== undefined && val !== "";
                const fallbackVal = currToken.defaultValue ?
                    (this.ExpandArgs([currToken.defaultValue])[0] ?? "")
                    : "";
                let resolved = val ?? "";
                if (currToken.fallback ===
                Tokens.DEFAULT_FALLBACK) {
                    resolved = isSet ? val! : fallbackVal;
                } else if (currToken.fallback ===
                Tokens.ASSIGN_FALLBACK) {
                    if (isSet) {
                        resolved = val!;
                    } else {
                        this.env.setVariable(varName,
                        fallbackVal);
                        resolved = fallbackVal;
                    }
                } else if (currToken.fallback ===
                Tokens.ALTERNATE_FALLBACK) {
                    resolved = isSet ? fallbackVal : "";
                } else if (currToken.fallback ===
                Tokens.ERROR_FALLBACK) {
                    if (!isSet) {
                        throw new Error(`${varName}:  ${fallbackVal || "parameter null or not set"}`);
                    }
                    resolved = val!;
                }
                expandedVars.push(new WordNode(
                    new TokenModel(Tokens.EXPANDED_WORD,
                    resolved,
                    currToken.astToken.StartingPosition,
                    currToken.astToken.tokenLine),
                    resolved
                ));
            }
            else if(currToken instanceof StringNode && currToken.astToken.TokenType === Tokens.DOUBLE_QUOTE_STRING){
                const expandedArith = currToken.astToken.TokenValue.replace(
                    /(\\)?\$\(\(([\s\S]*?)\)\)/g,
                    (_m, slash, inner) => slash ? `\\$((${inner}))` :
                    this.MathEvaluator(inner).toString()
                );
                const withSubs = expandedArith.replace(
                    /(\\)?\$\(([^)]+)\)/g,
                    (_m, slash, inner) => {
                        if(slash) { return `\\$(${inner})`;}
                        const lx = new Lexer(inner);
                        const toks = [];
                        let token = lx.GetNextToken();
                        while(token && token.TokenType !== Tokens.EOF){
                            toks.push(token);
                            token = lx.GetNextToken();
                        }
                        toks.push(token);
                        const prog = new Parser(toks).parseProgram();
                        const res = this.evaluator.evaluate(prog, true);
                        return (res?.toString() ?? "").replace(/\r?\n/g, " ").trimEnd();
                    }
                );
                const expanded = withSubs.replace(
                    /\\([$\\])|\$\{([^}]+)\}|\$([a-zA-Z_][a-zA-Z0-9_]*|[0-9]+|[?*@$\-!#])/g,
                    (_m, escaped ,braced, simple) => {
                        if(escaped) { return escaped;}
                        if (braced && braced.includes(":-")) {
                            const [name, fallback] = braced.split(":-", 2);
                            const val = this.env.getVariable(name!)?.value;
                            return val !== undefined && val !== "" ? val :
                            (fallback ?? "");
                        }
                        else if (braced && braced.includes(":+")) {
                            const [name, alt = ""] = braced.split(":+", 2);
                            const variable = this.env.getVariable(name!);
                            return (variable?.value !== undefined && variable.value !== "") ? alt : "";
                        }
                        else if (braced && braced.includes(":=")) {
                            const [name, def = ""] = braced.split(":=", 2);
                            const variable = this.env.getVariable(name!);
                            if (variable?.value !== undefined && variable.value !== "") {
                                return variable.value;
                            }
                            this.env.setVariable(name!, def);
                            return def;
                        }
                        else if(braced && braced.includes(":?")){
                            const [name, msg = "When using the :? fallback, the value must be set"] 
                                             = braced.split(":?",2);
                            const varInfo = this.env.getVariable(name);
                            if(varInfo?.value === undefined || varInfo.value === ""){
                                throw new Error(`${name}: ${msg}`);
                            }
                            return varInfo.value;
                        }
                        return this.env.getVariable(braced ?? simple)?.value
                        ?? "";
                    }
                );
                expandedVars.push(new StringNode(
                    new TokenModel(Tokens.DOUBLE_QUOTE_STRING, expanded, currToken.astToken.StartingPosition,
                    currToken.astToken.tokenLine),
                    expanded
                ));
            }
            else if(currToken instanceof VariableNode){
                const varName = currToken.name;
                const value = this.env.getVariable(varName)?.value || "";
                expandedVars.push(new WordNode(new TokenModel(Tokens.EXPANDED_WORD, value, 
                                               currToken.astToken.StartingPosition, 
                                               currToken.astToken.tokenLine),
                                               value)
                                )
            }
            else{
                expandedVars.push(currToken!);
            }
        }
        return expandedVars;
    }
    public TildeExpander(parts : Expression[]){
        const homePath = this.env.getVariable("HOME")?.value || DEFAULT_HOME_PATH;
        return parts.map(part => {
            if(part instanceof WordNode && (part.raw === "~" || part.raw === "~/")){
                const extended = part.raw.replace("~", homePath);
                return new WordNode(new TokenModel(Tokens.EXPANDED_TILDE, extended,
                    part.astToken.StartingPosition, part.astToken.tokenLine
                ), extended);
            }
            return part;
        })
    }
    public ExpandArgs(args : Expression[]){
        let expandedTilde = this.TildeExpander(args);
        let expandedVars = this.VariableExpander(expandedTilde);
        let expandedArithmetic = this.ExpandArithmetic(expandedVars);
        let expandedCommands = this.ExpandCommands(expandedArithmetic);
        let splitWords = this.SplitWord(expandedCommands);
        let rawStrings : string[] = [];
        splitWords.forEach(Word => {
            const rawWord = Word
            if(rawWord instanceof WordNode){
                rawStrings.push(...this.FileExpander([rawWord.raw]));
            }
            else if(Word instanceof StringNode){
                rawStrings.push(Word.astToken.TokenValue);
            }
            else if(Word instanceof Expression){
                rawStrings.push(Word.astToken.TokenValue);
            }
            else{
                rawStrings.push(Word.toString());
            }
        });
        return rawStrings;
    }
    public ExpandCommands(parts : Expression[]){
        let expandedCommands : Expression[] = [];
        for(let part of parts){
            if(part instanceof CommandSubNode){
                let captureResponse = true;
                let evaluatedCommand = this.evaluator.evaluate(part.inner, captureResponse);
                let Trimmed = evaluatedCommand?.toString().split('\n').join(' ');
                expandedCommands.push(new WordNode(new TokenModel(Tokens.WORD,Trimmed!.trimEnd(),
                    part.astToken.StartingPosition, part.astToken.tokenLine), Trimmed!.trimEnd()));
            }
            else{
                expandedCommands.push(part);
            }
        }
        return expandedCommands;
    }
}