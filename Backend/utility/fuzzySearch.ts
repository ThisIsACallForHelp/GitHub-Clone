function levenshtein(a: string, b: string): number {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; ++i) {
        dp[i][0] = i;
    }
    for (let j = 0; j <= b.length; ++j) {
        dp[0][j] = j;
    }
    for (let i = 1; i <= a.length; ++i) {
        for (let j = 1; j <= b.length; ++j) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
        }
    }
    return dp[a.length][b.length];
}

export function fuzzyScore(query: string, target: string): number {
    const q = query.trim().toLocaleLowerCase();
    const t = target.trim().toLocaleLowerCase();
    if(!q || t.includes(q)){
        return 1;
    }
    const parts = [t, ...t.split(/[-_\s]+/).filter(Boolean)];
    let best = 0;
    for(const part of parts){
        const score = 1 - levenshtein(q, part) / Math.max(q.length, part.length);
        if(score > best) best = score;
    }
    return best;
}
