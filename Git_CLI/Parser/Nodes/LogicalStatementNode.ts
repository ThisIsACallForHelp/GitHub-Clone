import { TokenModel } from "../../Lexer/TokenModel.ts";
import { Tokens } from "../../Lexer/LexerTokens.ts";
import { Statement } from "./Statement.ts";
export class LogicalStatementNode extends Statement{
    public left : Statement;
    public right : Statement;
    public operator : Tokens.AND  | Tokens.OR;
    public constructor(astToken : TokenModel, left: Statement, 
                       right: Statement, operator: Tokens.AND  | Tokens.OR)
    {
        super(astToken);
        this.left = left;
        this.right = right;
        this.operator = operator;
    }
}