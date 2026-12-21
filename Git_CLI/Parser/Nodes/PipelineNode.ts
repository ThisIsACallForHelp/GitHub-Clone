import type { TokenModel } from "../../Lexer/TokenModel.ts";
import { CommandListNode } from "./CommandListNode.ts";
import { Statement } from "./Statement.ts";

export class PipelineNode extends Statement{
    public commands : CommandListNode;
    public isNegated : boolean;
    public constructor(astToken : TokenModel, Commands: CommandListNode, negated : boolean = false )
    {
        super(astToken);
        this.commands = Commands;
        this.isNegated = negated;
    }
}