import type { ReactNode, CSSProperties } from "react";


interface PanelProps {
  children: ReactNode;
  style?: CSSProperties;
  delay?: number;
}

export function Panel({ children, style = {}, delay = 0 }: PanelProps) {
  return (
    <div className="panel" style={{ animationDelay: `${delay}s`, ...style }}>
      {children}
    </div>
  );
}
