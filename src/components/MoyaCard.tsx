import { motion } from "framer-motion";
import { Edit3, Trash2 } from "lucide-react";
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
        style={{
          cursor: "pointer",
          borderRadius: 12,
          boxShadow: focused ? "0 10px 24px rgba(0,0,0,0.25)" : "0 4px 8px rgba(0,0,0,0.1)",
          padding: 12,
          backgroundColor: "#fff",
          zIndex: focused ? 20 : 1,
          // If focused, let size be auto/larger to fit content. If not focused, keep fixed size (defined in CSS or overridden here if needed)
          width: focused ? "auto" : "200px",
          height: focused ? "auto" : "120px",
          maxWidth: focused ? "90vw" : "200px",
          maxHeight: focused ? "80vh" : "120px",
          overflow: focused ? "auto" : "hidden",
        }}
      >
        <div className="moya-content">
          <div
            className="moya-text"
            style={{
              marginBottom: 10,
              // Line clamp for non-focused state
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: focused ? "unset" : 3, // clamp to 3 lines (approx fits in 120px card)
              overflow: "hidden",
            }}
          >
            {moya.content}
          </div>
          <div className="moya-meta" style={{ fontSize: 12, color: "#666", display: "flex", justifyContent: "space-between" }}>
            {/* Number removed as requested */}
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
