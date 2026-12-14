import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import { postExtensions } from "@/lib/editor";

/** Renders a stored Tiptap document on the server. */
export function PostBody({ json }: { json: object }) {
  return <>{renderToReactElement({ content: json as never, extensions: postExtensions })}</>;
}
