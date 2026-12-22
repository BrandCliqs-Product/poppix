"use client";

import { useEffect, useRef } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your blog or case study here...",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const exec = (cmd: string, arg?: string) => {
    document.execCommand(cmd, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const addLink = () => {
    const url = window.prompt("Enter link URL (https://...):");
    if (url) exec("createLink", url);
  };

  return (
    <div>
      <div className="pp-rte-toolbar" role="toolbar" aria-label="Formatting">
        <button type="button" className="pp-rte-btn" onClick={() => exec("bold")}>
          <b>B</b>
        </button>
        <button type="button" className="pp-rte-btn" onClick={() => exec("italic")}>
          <i>I</i>
        </button>
        <button type="button" className="pp-rte-btn" onClick={() => exec("formatBlock", "H2")}>
          H2
        </button>
        <button type="button" className="pp-rte-btn" onClick={() => exec("formatBlock", "H3")}>
          H3
        </button>
        <button type="button" className="pp-rte-btn" onClick={() => exec("insertUnorderedList")}>
          • List
        </button>
        <button type="button" className="pp-rte-btn" onClick={() => exec("insertOrderedList")}>
          1. List
        </button>
        <button type="button" className="pp-rte-btn" onClick={() => exec("formatBlock", "BLOCKQUOTE")}>
          Quote
        </button>
        <button type="button" className="pp-rte-btn" onClick={addLink}>
          Link
        </button>
      </div>
      <div
        ref={editorRef}
        className="pp-rte-area pp-prose"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />
    </div>
  );
}
