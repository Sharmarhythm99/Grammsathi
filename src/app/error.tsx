"use client";
export default function Err({ reset }: { reset: () => void }) { return <div className="py-16 text-center"><h1 className="text-2xl font-bold">Something went wrong</h1><button className="btn mt-4" onClick={reset}>Try again</button></div>; }
