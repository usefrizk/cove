import { useRef, useState } from "react";
import { Globe, ImagePlus, Loader2, Lock, Send, Users, X } from "lucide-react";
import toast from "react-hot-toast";
import { CreatePosts } from "../serives/PostServies";
import { getApiError } from "../serives/api";
import { useAuth } from "../context/AuthContext";
import type { IPost } from "../types/postsType";
import { autoGrow, cn } from "../utils/format";
import Avatar from "../components/Avatar";

const audiences = [
  { value: "public", label: "Public", icon: Globe },
  { value: "following", label: "Followers", icon: Users },
  { value: "only_me", label: "Only me", icon: Lock },
];

interface AddPostProps {
  onCreated?: (post: IPost) => void;
}

export default function AddPost({ onCreated }: AddPostProps) {
  const { user } = useAuth();
  const [name, setName] = useState<string>("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [privacy, setPrivacy] = useState("public");
  const [isloading, setIsloading] = useState<boolean>(false);
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function handlePhoto(file?: File) {
    if (!file) return;

    setPhoto(file);
    setImageUrl(URL.createObjectURL(file));
  }

  function reset() {
    setName("");
    setPhoto(null);
    setImageUrl("");
    setPrivacy("public");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  async function postAdd() {
    if (!name.trim() && !photo) {
      toast.error("Write something or pick a photo first.");
      return;
    }

    const formdata = new FormData();
    if (name.trim()) formdata.append("body", name.trim());
    if (photo) formdata.append("image", photo);
    formdata.append("privacy", privacy);

    try {
      setIsloading(true);
      const post = await CreatePosts(formdata);
      toast.success("Post published");
      reset();
      onCreated?.(post);
    } catch (error) {
      toast.error(getApiError(error, "Could not publish this post."));
    } finally {
      setIsloading(false);
    }
  }


  return (
    <div className="rounded-3xl border border-stone-200/70 bg-white p-4 shadow-soft">
      <div className="flex items-start gap-3">
        <Avatar src={user?.photo} name={user?.name} size={44} ring />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-stone-900">
              {user?.name || "Cove member"}
            </p>

            <select
              value={privacy}
              onChange={(event) => setPrivacy(event.target.value)}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] font-bold text-stone-600 outline-none transition hover:border-ember-200 focus:border-ember-300 focus:ring-4 focus:ring-ember-100"
              aria-label="Post audience"
            >
              {audiences.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

          </div>

          <textarea
            ref={textareaRef}
            value={name}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(event) => {
              setName(event.target.value);
              autoGrow(event.target);
            }}
            placeholder={`What's on your mind, ${user?.name?.split(" ")[0] || "friend"}?`}
            rows={focused || name ? 3 : 2}
            className="mt-2 w-full resize-none rounded-2xl bg-stone-50 px-3.5 py-3 text-sm leading-6 text-stone-800 outline-none transition placeholder:text-stone-400 focus:bg-white focus:ring-2 focus:ring-ember-200"
          />
        </div>
      </div>

      {imageUrl && (
        <div className="relative mt-3 overflow-hidden rounded-2xl border border-stone-200">
          <img
            src={imageUrl}
            alt="Preview"
            className="max-h-80 w-full bg-stone-50 object-contain"
          />

          <button
            type="button"
            onClick={() => {
              setPhoto(null);
              setImageUrl("");
            }}
            className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-stone-900/70 text-white transition hover:bg-rose-500"
            aria-label="Remove photo"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
        <label className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-stone-600 transition hover:bg-stone-50 hover:text-ember-700">
          <ImagePlus size={18} className="text-emerald-500" />
          Photo
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => handlePhoto(event.target.files?.[0])}
          />
        </label>

        <button
          type="button"
          onClick={postAdd}
          disabled={isloading}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl bg-ember-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-ember-600/20 transition hover:bg-ember-700 active:scale-[0.99] disabled:opacity-60",
          )}
        >
          {isloading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Send size={16} />
          )}
          Post
        </button>
      </div>
    </div>
  );
}
