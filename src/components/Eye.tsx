import { useState, useEffect, useRef } from "react";

interface EyeProps {
  tagColor: string;
  shape: "circle" | "ellipse" | "diamond";
  isAngry: boolean;
  focused?: boolean;
}

export default function Eye({ tagColor, shape, isAngry, focused = false }: EyeProps) {
  const eyeRef = useRef<SVGSVGElement>(null);
  const [pupilPos, setPupilPos] = useState({ x: 10, y: 7 });

  useEffect(() => {
    // focused状態の時は目の動きを止める
    if (focused) return;
    
    function onMouseMove(e: MouseEvent) {
      if (!eyeRef.current) return;
      const rect = eyeRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const maxDist = 4;
      const dist = Math.min(Math.sqrt(dx * dx + dy * dy), maxDist);
      const angle = Math.atan2(dy, dx);
      setPupilPos({
        x: 10 + dist * Math.cos(angle),
        y: 7 + dist * Math.sin(angle),
      });
    }
    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, [focused]);

  const pupilRadius = isAngry ? 5 : 3;

  return (
    <svg ref={eyeRef} width="20" height="14" viewBox="0 0 20 14" style={{ margin: "0 4px" }}>
      <ellipse cx="10" cy="7" rx="10" ry="7" fill="#fff" stroke="#000" />
      {shape === "circle" && <circle cx={pupilPos.x} cy={pupilPos.y} r={pupilRadius} fill={tagColor} />}
      {shape === "ellipse" && (
        <ellipse cx={pupilPos.x} cy={pupilPos.y} rx={pupilRadius + 1} ry={pupilRadius} fill={tagColor} />
      )}
      {shape === "diamond" && (
        <polygon
          points={`
            ${pupilPos.x},${pupilPos.y - pupilRadius}
            ${pupilPos.x + pupilRadius},${pupilPos.y}
            ${pupilPos.x},${pupilPos.y + pupilRadius}
            ${pupilPos.x - pupilRadius},${pupilPos.y}
          `}
          fill={tagColor}
        />
      )}
    </svg>
  );
}
