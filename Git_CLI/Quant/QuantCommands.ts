

const quantHandlers  : Record<string, (args: string[]) => string> = {
    init: (args) => handleInit(args), //i need the remote origin
    add: (args) => handleAdd(args), //i need the files and changes
    reset: (args) => handleReset(args), //i need the branchId
    commit: (args) => handleCommit(args), //i need the message and everything
    log: (args) => handleLog(args), //i need repoID & branchId
    branch: (args) => handleBranch(args),//i need branch name (or id?) + repoId
    checkout: (args) => handleCheckout(args), //i need branch name (or id?) + repoId
    login: (args) => handleLogin(args), //user credentials (a.k.a name and password)
    logout: () => handleLogout(), //just exit the session
    remote: (args) => handleRemote(args), //url + repoId
    push: (args) => handlePush(args), //the files
    pull: (args) => handlePull(args), //repoId, branch id and commit hash
    clone: (args) => handleClone(args) //url + repo name
};
const helpText = [
    "usage: quant <command> [<args>]",
    "",
    "init               Create an empty Quant repository",
    "add <file | .>     Stage files for the next commit",
    "status             Show working tree status",
    "commit -m <msg>    Record staged changes",
    "log                Show commit history",
].join("\n") + "\n";
export function runHandlers(args : string[]){
    const [subcommand, ...cmdArgs] = args;
    if(!subcommand || subcommand === "--help" || subcommand === "-h"){
        return {stdout: Buffer.from(helpText), status: 0};
    }
    const func = quantHandlers[subcommand];
    if(!func){
        return {stdout: Buffer.from(`${subcommand} isnt a valid quant command`), status: 1};
    }
    try{
        return {stdout: Buffer.from(func(cmdArgs)), status: 0};
    }
    catch(err : any){
        return {stdout: Buffer.from(`caught and error -> ${err?.message ?? err}`),status: 1 };
    }
}

function handleInit(args: string[]) : string{
    return "";
}

function handleAdd(args: string[]) : string{
    return "";
}
function handleReset(args: string[]) : string{
    return "";
}
function handleCommit(args: string[]): string{
    return "";
}
function handleLogin(args: string[]) : string{
    return "";
}
function handleLog(args: string[]) : string{
    return "";
}
function handleBranch(args: string[]) : string{
    return "";
}
function handleCheckout(args: string[]) : string{
    return "";
}
function handleLogout() : string{
    return "";
}
function handleRemote(args: string[]) : string{
    return "";
}
function handlePush(args: string[]) : string{
    return "";
}
function handlePull(args: string[]) : string{
    return "";
}
function handleClone(args: string[]) : string{
    return "";
}
