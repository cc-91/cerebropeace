import { MessageCircle, Plus, X, Trash2 } from "lucide-react";
import type { ChatSession } from "@/lib/store";

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  open: boolean;
  onClose: () => void;
}

const ChatSidebar = ({ sessions, activeId, onSelect, onNew, onDelete, open, onClose }: ChatSidebarProps) => {
  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-foreground/10 backdrop-blur-sm z-40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`
          fixed top-0 left-0 h-full w-72 z-50 glass-strong
          transition-transform duration-300 ease-out flex flex-col
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <h2 className="font-display font-bold text-foreground">Chats</h2>
          <div className="flex gap-2">
            <button onClick={onNew} className="p-2 rounded-xl hover:bg-primary/10 transition-colors">
              <Plus className="w-5 h-5 text-primary" />
            </button>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-primary/10 transition-colors lg:hidden">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">No conversations yet</p>
          )}
          {sessions.map((s) => (
            <div
              key={s.id}
              className={`
                group w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3 cursor-pointer
                ${activeId === s.id ? "glass-strong" : "hover:bg-primary/5"}
              `}
              onClick={() => { onSelect(s.id); onClose(); }}
            >
              <MessageCircle className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm truncate text-foreground flex-1">{s.title}</span>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(s.id); }}
                className="p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition-all"
                title="Delete conversation"
              >
                <Trash2 className="w-3.5 h-3.5 text-destructive" />
              </button>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
};

export default ChatSidebar;
