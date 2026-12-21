import * as fs from "node:fs";
import * as os from "node:os";

 const handlers: Record<string, (args: string[], stdin: string) => string> = {
    echo:  (args) => args.join(" ") + "\n",
    pwd:   () => process.cwd() + "\n",
    cd:    (args) => { process.chdir(args[0] || os.homedir()); return ""; },
    ls:    (args) => fs.readdirSync(args.find(a => !a.startsWith("-")) || ".").join("\n") + "\n",
    cat:   (args, stdin) => args.length ? args.map(f => fs.readFileSync(f, "utf8")).join("") : stdin,
    mkdir: (args) => { args.filter(a => !a.startsWith("-")).forEach(d => fs.mkdirSync(d, { recursive: true })); return ""; },
    touch: (args) => { args.forEach(f => fs.closeSync(fs.openSync(f, "a"))); return ""; },
    rm:    (args) => { args.filter(a => !a.startsWith("-")).forEach(f => fs.rmSync(f, { recursive: true, force: true })); return ""; },
    clear: () => "",
};

export function runBuiltin(cmd: string, args: string[], stdin = "") {
    if(cmd === "true") { return {stdout: Buffer.alloc(0), status:0};}
    if(cmd === "false") { return {stdout: Buffer.alloc(0), status:1};}
    const fn = handlers[cmd];
    if (!fn) return null;
    try {
    return { stdout: Buffer.from(fn(args, stdin)), status: 0 };
    } catch (err: any) {
    return { stdout: Buffer.from(`${cmd}: ${err?.message ?? err}\n`), status: 1 };
    }
} 