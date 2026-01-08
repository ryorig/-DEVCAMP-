import { useState } from "react";
import { motion } from "framer-motion";
import { Edit3, Trash2 } from "lucide-react";
import Eye from "./Eye";
import type { MoyaPost } from "../lib/supabase";

interface MoyaCardProps {
  moya: MoyaPost;
  index: number;
  isOwnPost: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onDoubleClick?: () => void;
  focused?: boolean;
}

export default function MoyaCard({ moya, index, isOwnPost, onEdit, onDelete, onDoubleClick, focused = false }: MoyaCardProps) {
  const [isAngry, setIsAngry] = useState(false);
  

  // タグ・カテゴリによる色・形設定例
  const tagColorMap: { [key: string]: string } = {
    fun: "#3498db",
    serious: "#e74c3c",
    default: "#2ecc71",
  };
  const tagShapeMap: { [key: string]: "circle" | "ellipse" | "diamond" } = {
    fun: "circle",
    serious: "diamond",
    default: "ellipse",
  };
  const tag = (moya.tag || "");
  const feeling = (moya.feeling || tag.split("|").find(t => t.startsWith("気持ち:"))?.split(":")[1] || "");
  const kind = (moya.kind || tag.split("|").find(t => t.startsWith("種類:"))?.split(":")[1] || "");
  const colorSeed = feeling || kind || "default";
  const tagLower = colorSeed.toLowerCase();
  const eyeColor = tagColorMap[tagLower] || tagColorMap["default"];
  const eyeShape = tagShapeMap[tagLower] || tagShapeMap["default"];

  const cardVariants = {
    initial: { scale: 0, rotate: -10 },
    animate: { scale: 1, rotate: 0 },
    hover: { scale: 1.05, rotate: 2 },
  } as const;

  return (
    <>
      <motion.div
        className="moya-card"
        variants={cardVariants}
        initial="initial"
        animate={focused ? { scale: 1.0, rotate: 0 } : "animate"}
        whileHover="hover"
        transition={{ type: "spring", stiffness: 160, damping: 18, delay: index * 0.05 }}
        onMouseEnter={() => setIsAngry(true)}
        onMouseLeave={() => setIsAngry(false)}
        onDoubleClick={onDoubleClick}
        style={{ cursor: "pointer", borderRadius: 12, boxShadow: focused ? "0 10px 24px rgba(0,0,0,0.25)" : "0 4px 8px rgba(0,0,0,0.1)", padding: 12, backgroundColor: "#fff", zIndex: focused ? 20 : 1 }}
      >
        <div className="eye-container" style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
          <Eye tagColor={eyeColor} shape={eyeShape} isAngry={isAngry} focused={focused} />
          <Eye tagColor={eyeColor} shape={eyeShape} isAngry={isAngry} focused={focused} />
        </div>
        <div className="moya-content">
          <div className="moya-text" style={{ marginBottom: 10 }}>{moya.content}</div>
          <div className="moya-meta" style={{ fontSize: 12, color: "#666", display: "flex", justifyContent: "space-between" }}>
            <div className="moya-number">#{index + 1}</div>
            <div className="moya-username">@{moya.username}</div>
          </div>
          {isOwnPost && (
            <div className="moya-actions" style={{ marginTop: 8, display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={onEdit} style={{ border: "none", background: "none", cursor: "pointer" }} aria-label="Edit">
                <Edit3 size={18} />
              </button>
              <button onClick={onDelete} style={{ border: "none", background: "none", cursor: "pointer" }} aria-label="Delete">
                <Trash2 size={18} />
              </button>
            </div>
          )}
        </div>
      </motion.div>

      
    </>
  );
}
