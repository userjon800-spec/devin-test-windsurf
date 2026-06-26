"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Undo,
  Redo,
} from "lucide-react";

type Props = {
  value: string;
  onChange: (html: string) => void;
};

export function RichTextEditor({ value, onChange }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);

  // Initialize content once (and when value is reset externally while not editing).
  useEffect(() => {
    if (ref.current && !focused && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
    }
  }, [value, focused]);

  function exec(command: string, arg?: string) {
    document.execCommand(command, false, arg);
    ref.current?.focus();
    sync();
  }

  function sync() {
    if (ref.current) onChange(ref.current.innerHTML);
  }

  function addLink() {
    const url = window.prompt("Enter URL");
    if (url) exec("createLink", url);
  }

  const tools = [
    { icon: Bold, action: () => exec("bold"), label: "Bold" },
    { icon: Italic, action: () => exec("italic"), label: "Italic" },
    {
      icon: Heading2,
      action: () => exec("formatBlock", "<h2>"),
      label: "Heading 2",
    },
    {
      icon: Heading3,
      action: () => exec("formatBlock", "<h3>"),
      label: "Heading 3",
    },
    {
      icon: List,
      action: () => exec("insertUnorderedList"),
      label: "Bullet list",
    },
    {
      icon: ListOrdered,
      action: () => exec("insertOrderedList"),
      label: "Numbered list",
    },
    {
      icon: Quote,
      action: () => exec("formatBlock", "<blockquote>"),
      label: "Quote",
    },
    { icon: Link2, action: addLink, label: "Link" },
    { icon: Undo, action: () => exec("undo"), label: "Undo" },
    { icon: Redo, action: () => exec("redo"), label: "Redo" },
  ];

  return (
    <div className="overflow-hidden rounded-md border border-border">
      <div className="flex flex-wrap gap-1 border-b border-border bg-foreground/5 p-2">
        {tools.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.label}
            aria-label={t.label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={t.action}
            className="flex h-8 w-8 items-center justify-center rounded hover:bg-foreground/10"
          >
            <t.icon className="h-4 w-4" />
          </button>
        ))}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={sync}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          sync();
        }}
        data-placeholder="Write your article content here…"
        className="article-body min-h-[280px] bg-background p-4 text-sm outline-none empty:before:text-muted empty:before:content-[attr(data-placeholder)]"
      />
    </div>
  );
}
