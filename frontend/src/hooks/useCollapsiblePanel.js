import { useCallback, useState } from "react";
import { usePanelRef } from "react-resizable-panels";

// ! a resizable panel that can fold down to its header, like LeetCode's console.
// ! Spread `panelProps` on the <Panel>; `collapsed` stays right when the user drags it shut too.
export const useCollapsiblePanel = (collapsedSize) => {
  const panelRef = usePanelRef();
  const [collapsed, setCollapsed] = useState(false);

  const toggle = useCallback(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (panel.isCollapsed()) panel.expand();
    else panel.collapse();
  }, [panelRef]);

  // ? Run and Submit call this so their result is never hidden
  const expand = useCallback(() => {
    const panel = panelRef.current;
    if (panel?.isCollapsed()) panel.expand();
  }, [panelRef]);

  const panelProps = {
    panelRef,
    collapsible: true,
    collapsedSize,
    onResize: () => setCollapsed(!!panelRef.current?.isCollapsed()),
  };

  return { collapsed, toggle, expand, panelProps };
};
