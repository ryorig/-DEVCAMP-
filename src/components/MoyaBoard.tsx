import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, RotateCcw } from "lucide-react";
import MoyaCard from "./MoyaCard";
import { MoyaService } from "../services/moyaService";
import type { MoyaPost, MoyaComment } from "../lib/supabase";

interface MoyaBoardProps {
  username: string;
  onNavigateToProfile: () => void;
  onNavigateToMap: () => void;
}

export default function MoyaBoard({ username, onNavigateToProfile, onNavigateToMap }: MoyaBoardProps) {
  const [moyas, setMoyas] = useState<MoyaPost[]>([]);
  const [showInput, setShowInput] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [editingPost, setEditingPost] = useState<MoyaPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, { items: MoyaComment[]; loading: boolean }>>({});
  const [newComment, setNewComment] = useState<string>("");
  const feelings = [
    "不安",
    "怒り",
    "悲しみ",
    "孤独",
    "喜び混じりの葛藤",
    "喜怒哀楽",
  ] as const;
  const kinds = [
    "今すぐ解消したいヘルプ",
    "中長期で悩んでいるヘルプ",
    "解決策が思いつかないヘルプ",
    "ただ吐き出したいヘルプ",
  ] as const;
  const [selectedFeeling, setSelectedFeeling] = useState<string>("");
  const [selectedKind, setSelectedKind] = useState<string>("");
  const handleEmpathy = async (id: string) => {
    try {
      const updated = await MoyaService.addEmpathy(id);
      setMoyas((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch (e) {
      console.error(e);
      alert("共感の送信に失敗しました");
    }
  };

  const composeTag = (feeling?: string, kind?: string) => {
    const f = feeling && feeling.trim() ? `気持ち:${feeling.trim()}` : "";
    const k = kind && kind.trim() ? `種類:${kind.trim()}` : "";
    return [f, k].filter(Boolean).join("|") || undefined;
  };
  const parseTag = (tag?: string | null) => {
    const result = { feeling: "", kind: "" } as { feeling: string; kind: string };
    if (!tag) return result;
    tag.split("|").forEach((part) => {
      const [key, value] = part.split(":");
      if (key === "気持ち" && value) result.feeling = value;
      if (key === "種類" && value) result.kind = value;
    });
    return result;
  };

  useEffect(() => {
    loadMoyas();
  }, []);


  const loadMoyas = async () => {
    try {
      setLoading(true);
      const posts = await MoyaService.getAllPosts();
      setMoyas(posts);
    } catch (error) {
      console.error("Failed to load moyas:", error);
    } finally {
      setLoading(false);
    }
  };

  const addMoya = async () => {
    if (inputValue.trim()) {
      try {
        const newPost = await MoyaService.createPost(
          inputValue.trim(),
          username,
          composeTag(selectedFeeling, selectedKind),
          selectedFeeling || undefined,
          selectedKind || undefined
        );
        setMoyas((prev) => [newPost, ...prev]);
        setInputValue("");
        setSelectedFeeling("");
        setSelectedKind("");
        setShowInput(false);
      } catch (error) {
        console.error("Failed to create moya:", error);
        alert("ヘルプの投稿に失敗しました");
      }
    }
  };

  const updateMoya = async () => {
    if (editingPost && inputValue.trim()) {
      try {
        const updatedPost = await MoyaService.updatePost(
          editingPost.id,
          inputValue.trim(),
          composeTag(selectedFeeling || undefined, selectedKind || undefined),
          selectedFeeling || undefined,
          selectedKind || undefined
        );
        setMoyas((prev) =>
          prev.map((moya) => (moya.id === editingPost.id ? updatedPost : moya))
        );
        setInputValue("");
        setEditingPost(null);
        setSelectedFeeling("");
        setSelectedKind("");
        setShowInput(false);
      } catch (error) {
        console.error("Failed to update moya:", error);
        alert("ヘルプの更新に失敗しました");
      }
    }
  };

  const deleteMoya = async (id: string) => {
    if (window.confirm("このヘルプを削除しますか？")) {
      try {
        await MoyaService.deletePost(id);
        setMoyas((prev) => prev.filter((moya) => moya.id !== id));
      } catch (error) {
        console.error("Failed to delete moya:", error);
        alert("ヘルプの削除に失敗しました");
      }
    }
  };

  const startEdit = (post: MoyaPost) => {
    setEditingPost(post);
    setInputValue(post.content);
    const parsed = parseTag(post.tag);
    setSelectedFeeling(parsed.feeling || "");
    setSelectedKind(parsed.kind || "");
    setShowInput(true);
  };

  const focusMoya = (id: string) => {
    setFocusedId(id);
    // コメントロード（初回のみ）
    if (!comments[id]) {
      setComments((prev) => ({ ...prev, [id]: { items: [], loading: true } }));
      MoyaService.getComments(id)
        .then((res) => setComments((prev) => ({ ...prev, [id]: { items: res, loading: false } })))
        .catch(() => setComments((prev) => ({ ...prev, [id]: { items: [], loading: false } })));
    }
    const container = document.getElementById('moya-container');
    const target = document.getElementById(`moya-${id}`);
    if (!container || !target) return;
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const currentScrollLeft = container.scrollLeft;
    const currentScrollTop = container.scrollTop;
    const targetCenterX = targetRect.left - containerRect.left + currentScrollLeft + targetRect.width / 2;
    const targetCenterY = targetRect.top - containerRect.top + currentScrollTop + targetRect.height / 2;
    const desiredScrollLeft = Math.max(0, targetCenterX - container.clientWidth / 2);
    const desiredScrollTop = Math.max(0, targetCenterY - container.clientHeight / 2);
    container.scrollTo({ left: desiredScrollLeft, top: desiredScrollTop, behavior: 'smooth' });
  };

  

  return (
    <div className="moya-board">
      <motion.div
        className="board-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="board-stats">
          <span className="moya-count">{moyas.length}個のヘルプ</span>
          <motion.button
            onClick={loadMoyas}
            className="refresh-button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={loading}
          >
            <RotateCcw size={16} />
            {loading ? "読み込み中..." : "更新"}
          </motion.button>
        </div>
      </motion.div>
      <div className="moya-container" id="moya-container">
        <div className="moya-field">
          {loading ? (
            <div className="loading-message">ヘルプを読み込み中...</div>
          ) : (
            <AnimatePresence>
              {moyas.map((moya, index) => {
                const isOwnPost = moya.username === username;
                return (
                  <motion.div
                    key={moya.id}
                    className={`moya-wrapper${focusedId === moya.id ? " focused" : ""}`}
                    id={`moya-${moya.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 120, damping: 18, delay: index * 0.03 }}
                  >
                    <MoyaCard
                      moya={moya}
                      index={index}
                      isOwnPost={isOwnPost}
                      onEdit={() => startEdit(moya)}
                      onDelete={() => deleteMoya(moya.id)}
                      onDoubleClick={() => focusMoya(moya.id)}
                      focused={focusedId === moya.id}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </div>
      <motion.button
        onClick={() => setShowInput(true)}
        className="floating-add"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring" }}
        style={{
          position: "fixed",
          right: 24,
          bottom: 24,
          width: 56,
          height: 56,
          borderRadius: "50%",
          backgroundColor: "#3498db",
          color: "white",
          border: "none",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 100,
        }}
      >
        <Plus size={24} />
      </motion.button>

      {/* Focused Moya Modal-like Overlay */}
      <AnimatePresence>
        {focusedId && (
          <motion.div
            key="focus-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFocusedId(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 2000,
            }}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}
            >
              {(() => {
                const target = moyas.find((m) => m.id === focusedId);
                if (!target) return null;
                const isOwnPost = target.username === username;
                return (
                  <>
                    <MoyaCard
                      moya={target}
                      index={moyas.findIndex((m) => m.id === target.id)}
                      isOwnPost={isOwnPost}
                      onEdit={() => startEdit(target)}
                      onDelete={() => deleteMoya(target.id)}
                      onDoubleClick={() => setFocusedId(null)}
                      focused
                    />
                    <button
                      className="empathy-button"
                      onClick={(e) => { e.stopPropagation(); handleEmpathy(target.id); }}
                      style={{ marginTop: 8, padding: "10px 18px", borderRadius: 9999, border: "2px solid #000", background: "#fff", cursor: "pointer" }}
                    >
                      共感する {typeof target.empathy_count === 'number' ? `(${target.empathy_count})` : ''}
                    </button>
                    <div style={{ marginTop: 8, width: "min(640px, 92vw)" }}>
                      <div style={{ fontWeight: 600, marginBottom: 8 }}>アドバイス・コメント</div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <input
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="優しい言葉でアドバイスを書いてください"
                          style={{ flex: 1, padding: "8px 10px", border: "1px solid #ccc", borderRadius: 8 }}
                        />
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (!newComment.trim()) return;
                            const cleaned = await MoyaService.cleanCommentWithGemini(newComment.trim());
                            const saved = await MoyaService.createComment(target.id, username, cleaned);
                            setComments((prev) => ({
                              ...prev,
                              [target.id]: { items: [saved, ...(prev[target.id]?.items || [])], loading: false }
                            }));
                            setNewComment("");
                          }}
                          className="add-button"
                          style={{ padding: "8px 14px", borderRadius: 8, border: "2px solid #000", background: "#000", color: "#fff", cursor: "pointer" }}
                        >
                          送信
                        </button>
                      </div>
                      <div style={{ marginTop: 10, maxHeight: 240, overflowY: "auto" }}>
                        {comments[target.id]?.loading ? (
                          <div className="loading-message">読み込み中...</div>
                        ) : (
                          (comments[target.id]?.items || []).map((c: MoyaComment) => (
                            <div key={c.id} style={{ padding: 10, border: "1px solid #ddd", borderRadius: 8, background: "#fff", marginBottom: 8 }}>
                              <div style={{ fontSize: 12, color: "#666", marginBottom: 4 }}>@{c.username}</div>
                              <div style={{ fontSize: 14, color: "#111" }}>{c.content}</div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Modal */}
      <AnimatePresence>
        {showInput && (
          <motion.div
            className="input-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowInput(false);
              setEditingPost(null);
              setInputValue("");
            }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1000,
            }}
          >
            <motion.div
              className="input-modal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff",
                padding: 20,
                borderRadius: 12,
                width: "90%",
                maxWidth: 400,
              }}
            >
              <h3>{editingPost ? "ヘルプを編集" : "新しいヘルプを追加"}</h3>
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="今、心にあるヘルプを書いてください..."
                className="moya-input"
                maxLength={100}
                autoFocus
                style={{ width: "100%", height: 80, marginTop: 12, padding: 8, fontSize: 14 }}
              />
              <div
                className="modal-actions"
                style={{
                  marginTop: 16,
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 12,
                }}
              >
                <button
                  onClick={() => {
                    setShowInput(false);
                    setEditingPost(null);
                    setInputValue("");
                  }}
                  className="cancel-button"
                  style={{
                    backgroundColor: "#bbb",
                    border: "none",
                    padding: "6px 14px",
                    borderRadius: 8,
                    cursor: "pointer",
                    color: "white",
                  }}
                >
                  キャンセル
                </button>
                <button
                  onClick={editingPost ? updateMoya : addMoya}
                  className="add-button"
                  disabled={!inputValue.trim()}
                  style={{
                    backgroundColor: "#3498db",
                    border: "none",
                    padding: "6px 14px",
                    borderRadius: 8,
                    cursor: inputValue.trim() ? "pointer" : "default",
                    color: "white",
                  }}
                >
                  {editingPost ? "更新" : "追加"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
