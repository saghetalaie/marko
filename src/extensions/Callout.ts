import { Node, mergeAttributes } from "@tiptap/core";

export type CalloutType = "note" | "tip" | "important" | "warning" | "caution";

export const CALLOUT_TITLES: Record<CalloutType, string> = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
};

export const CALLOUT_ICONS: Record<CalloutType, string> = {
  note: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
  tip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
  important: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v4"/><path d="M12 15h.01"/></svg>`,
  warning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  caution: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
};

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  priority: 1000,

  addAttributes() {
    return {
      type: {
        default: "note",
        parseHTML: (element) =>
          element.getAttribute("data-callout-type") || "note",
        renderHTML: (attributes) => ({
          "data-callout-type": attributes.type,
        }),
      },
      dir: {
        default: null,
        parseHTML: (element) => element.getAttribute("dir"),
        renderHTML: (attributes) =>
          attributes.dir ? { dir: attributes.dir } : {},
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="callout"]',
      },
      {
        tag: "blockquote[data-callout-type]",
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const type = (node.attrs.type || "note").toLowerCase() as CalloutType;
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        class: `callout callout-${type}`,
        "data-type": "callout",
        "data-callout-type": type,
      }),
      [
        "div",
        { class: "callout-header", contenteditable: "false" },
        ["span", { class: "callout-icon" }],
        [
          "span",
          { class: "callout-title" },
          CALLOUT_TITLES[type] || type.toUpperCase(),
        ],
      ],
      ["div", { class: "callout-content" }, 0],
    ];
  },

  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("div");
      const type = (node.attrs.type || "note").toLowerCase() as CalloutType;
      dom.className = `callout callout-${type}`;
      dom.setAttribute("data-type", "callout");
      dom.setAttribute("data-callout-type", type);
      if (node.attrs.dir) {
        dom.setAttribute("dir", node.attrs.dir);
      }

      const header = document.createElement("div");
      header.className = "callout-header";
      header.contentEditable = "false";

      const iconSpan = document.createElement("span");
      iconSpan.className = "callout-icon";
      iconSpan.innerHTML = CALLOUT_ICONS[type] || CALLOUT_ICONS.note;

      const titleSpan = document.createElement("span");
      titleSpan.className = "callout-title";
      titleSpan.textContent = CALLOUT_TITLES[type] || type.toUpperCase();

      header.appendChild(iconSpan);
      header.appendChild(titleSpan);
      dom.appendChild(header);

      const contentDOM = document.createElement("div");
      contentDOM.className = "callout-content";
      dom.appendChild(contentDOM);

      return {
        dom,
        contentDOM,
        update(updatedNode) {
          if (updatedNode.type.name !== "callout") return false;
          const newType = (
            updatedNode.attrs.type || "note"
          ).toLowerCase() as CalloutType;
          dom.className = `callout callout-${newType}`;
          dom.setAttribute("data-callout-type", newType);
          if (updatedNode.attrs.dir) {
            dom.setAttribute("dir", updatedNode.attrs.dir);
          } else {
            dom.removeAttribute("dir");
          }
          iconSpan.innerHTML = CALLOUT_ICONS[newType] || CALLOUT_ICONS.note;
          titleSpan.textContent =
            CALLOUT_TITLES[newType] || newType.toUpperCase();
          return true;
        },
      };
    };
  },

  addStorage() {
    return {
      markdown: {
        serialize(state: any, node: any) {
          const type = (node.attrs.type || "note").toUpperCase();
          state.wrapBlock("> ", null, node, () => {
            state.write(`[!${type}]\n`);
            state.renderContent(node);
          });
        },
        parse: {
          updateDOM(element: HTMLElement) {
            const bqs = element.querySelectorAll("blockquote");
            bqs.forEach((bq) => {
              const firstP = bq.querySelector("p");
              if (!firstP) return;
              const text = firstP.textContent || "";
              const match = text.match(
                /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i
              );
              if (match) {
                const type = match[1].toLowerCase();
                if (firstP.firstChild && firstP.firstChild.nodeType === 3) {
                  firstP.firstChild.textContent =
                    firstP.firstChild.textContent!.replace(
                      /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i,
                      ""
                    );
                }
                if (firstP.firstChild && firstP.firstChild.nodeName === "BR") {
                  firstP.removeChild(firstP.firstChild);
                }
                if (
                  !firstP.textContent?.trim() &&
                  firstP.children.length === 0
                ) {
                  firstP.remove();
                }
                if (bq.children.length === 0) {
                  bq.appendChild(document.createElement("p"));
                }
                const div = document.createElement("div");
                div.setAttribute("data-type", "callout");
                div.setAttribute("data-callout-type", type);
                while (bq.firstChild) {
                  div.appendChild(bq.firstChild);
                }
                bq.parentNode?.replaceChild(div, bq);
              }
            });
          },
        },
      },
    };
  },
});
