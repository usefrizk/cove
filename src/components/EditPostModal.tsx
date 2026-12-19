import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import Modal from "./Modal";
import { updatePost } from "../serives/PostServies";
import { getApiError } from "../serives/api";
import type { IPost } from "../types/postsType";
import { autoGrow } from "../utils/format";

const privacyOptions = [
  { value: "public", label: "Public" },
  { value: "following", label: "Followers" },
  { value: "only_me", label: "Only me" },
];

interface EditPostModalProps {
  post: IPost;
  open: boolean;
  onClose: () => void;
  onSaved: (post: IPost) => void;
}

export default function EditPostModal({
  post,
  open,
  onClose,
  onSaved,
}: EditPostModalProps) {
  const [body, setBody] = useState(post.body || "");
  const [privacy, setPrivacy] = useState(post.privacy || "public");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!open) return;

    setBody(post.body || "");
    setPrivacy(post.privacy || "public");
    setImage(null);
    setPreview("");
    requestAnimationFrame(() => autoGrow(textareaRef.current));
  }, [open, post]);

  function pickImage(file?: File) {
    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function save() {
    if (!body.trim() && !image && !post.image) {
      toast.error("The post cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      const form = new FormData();
      form.append("body", body.trim());
      form.append("privacy", privacy);
      if (image) form.append("image", image);

      const updated = await updatePost(post._id, form);
      toast.success("Post updated");
      onSaved({ ...post, ...updated, body: updated.body ?? body.trim() });
      onClose();
    } catch (error) {
      toast.error(getApiError(error, "Could not update this post."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      title="Edit post"
      description="Update the text, the audience or replace the photo."
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-bold text-stone-600 transition hover:bg-stone-100"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-ember-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-ember-700 disabled:opacity-60"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Save changes
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <textarea
          ref={textareaRef}
          value={body}
          onChange={(event) => {
            setBody(event.target.value);
            autoGrow(event.target);
          }}
          rows={4}
          placeholder="What's on your mind?"
          className="w-full resize-none rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-3 text-sm leading-6 text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-ember-300 focus:bg-white focus:ring-4 focus:ring-ember-100"
        />

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-xs font-bold text-stone-600 transition hover:border-ember-200 hover:text-ember-700">
            <ImagePlus size={15} />
            {post.image ? "Replace photo" : "Add photo"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => pickImage(event.target.files?.[0])}
            />
          </label>

          <select
            value={privacy}
            onChange={(event) => setPrivacy(event.target.value)}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-600 outline-none transition focus:border-ember-300 focus:ring-4 focus:ring-ember-100"
          >
            {privacyOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {(preview || post.image) && (
          <div className="relative overflow-hidden rounded-2xl border border-stone-200">
            <img
              src={preview || post.image}
              alt="Post"
              className="max-h-56 w-full bg-stone-50 object-contain"
            />

            {preview && (
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setPreview("");
                }}
                className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-stone-900/70 text-white transition hover:bg-rose-500"
                aria-label="Remove selected photo"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
