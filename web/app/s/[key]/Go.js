"use client";
import { useEffect } from "react";
export default function Go({ to }) { useEffect(() => { location.replace(to); }, [to]); return <a href={to}>Open it</a>; }
