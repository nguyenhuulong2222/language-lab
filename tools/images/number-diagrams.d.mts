// Types for tools/images/number-diagrams.mjs (used by the tests).
export declare const NUMBER_DIAGRAMS: ReadonlyArray<{ id: string; questions: string[]; title: string; alt: string; caption: string; label: string; sublabel?: string }>;
export declare function numberDiagramSvg(id: string): { width: number; height: number; svg: string };
export declare function hemicycleSeats(count: number, rows?: number, inner?: number, outer?: number): Array<{ x: number; y: number }>;
