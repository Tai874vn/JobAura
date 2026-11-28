"use client";

/**
 * Renders the inline application form where a candidate writes an optional message and applies to a hiring post. Checks whether the candidate has a resume on file and shows a notice with a link to add one if missing. Shows the CV file the recruiter will be able to open, and lets the candidate attach or replace it (PDF or Word, up to 10 MB) before sending.
 *
 * Calls: GET /api/users/me/resume; POST /api/users/me/resume/file; POST /api/hiring-posts/:id/applications; useSession; validateResumeFile
 * Used by:
 *   - features/hiring/components/browse/hiring-post-card.tsx
 *   - features/hiring/components/browse/hiring-post-result-card.tsx
 *   - features/hiring/components/detail/hiring-post-detail-view.tsx
 *   - features/hiring/components/detail/hiring-post-panel.tsx
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, FileWarning, Paperclip, Send } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/features/auth/hooks/use-session";
import { hiringPostsApi } from "@/shared/api/endpoints";
import { usersApi } from "@/shared/api/endpoints/users";
import { resumeFileAccept, validateResumeFile } from "@/features/users/utils/resume";
import { queryKeys } from "@/shared/api/query-keys";
import { getErrorMessage } from "@/shared/lib/utils";
import { ButtonLink, Button, Textarea } from "@/shared/ui";

/**
 * The candidate's application form. Recruiters read the candidate's profile and resume, so a missing resume is
 * pointed out before sending; it doesn't block the application.
 */
export function ApplyPanel({ postId, onApplied, onCancel }: {
  postId: number;
  onApplied: () => void;
  onCancel?: () => void;
}) {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const messageId = useId();
  const [message, setMessage] = useState("");
  // Data: usersApi.myResume → GET /api/users/me/resume → NestjsBE/src/modules/users/services/user-resume.service.ts getMyResume()
  const resume = useQuery({ queryKey: queryKeys.myResume(user?.id), queryFn: usersApi.myResume, retry: false, staleTime: 60_000 });
  const hasNoResume = resume.isSuccess && !resume.data?.content;
  // The CV file goes with the application: the recruiter of this post can open it from the applicant panel.
  const cvFileName = resume.data?.content?.sourceFileUrl ? (resume.data.content.sourceFileName || "CV") : null;
  const fileInput = useRef<HTMLInputElement>(null);
  // Data: usersApi.uploadResumeFile → POST /api/users/me/resume/file → NestjsBE/src/modules/users/services/user-uploads.service.ts uploadResumeFile()
  const uploadCv = useMutation({
    mutationFn: (file: File) => usersApi.uploadResumeFile(file),
    onSuccess: () => {
      toast.success("CV file attached");
      void queryClient.invalidateQueries({ queryKey: queryKeys.myResume(user?.id) });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Could not upload your CV file")),
  });
  function pickCv(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const check = validateResumeFile(file);
    if (!check.valid) {
      toast.error(check.message);
      return;
    }
    uploadCv.mutate(file);
  }

  // Data: hiringPostsApi.apply → POST /api/hiring-posts/:id/applications → NestjsBE/src/modules/hiring-posts/services/hiring-posts.service.ts apply()
  const apply = useMutation({
    mutationFn: () => hiringPostsApi.apply(postId, { coverLetter: message.trim() || undefined }),
    onSuccess: () => {
      toast.success("Application sent");
      setMessage("");
      void queryClient.invalidateQueries({ queryKey: ["hiring-posts"] });
      void queryClient.invalidateQueries({ queryKey: ["pipeline"] });
      onApplied();
    },
    onError: (error) => toast.error(getErrorMessage(error, "Could not send your application")),
  });

  return (
    <div className="motion-popover mt-4 grid gap-3 rounded-lg border border-border bg-surface-muted p-4">
      {hasNoResume ? (
        <div role="note" className="flex flex-wrap items-start gap-3 rounded-lg border border-rating/40 bg-rating/10 p-3 text-sm">
          <FileWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1 leading-6">
            You haven&apos;t added a resume yet. The recruiter will see only your profile.
          </p>
          <ButtonLink href="/settings?section=resume" size="sm" variant="secondary">Add resume</ButtonLink>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-3 text-sm">
        <FileText className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="min-w-0 flex-1 leading-6">
          {cvFileName
            ? <>CV file sent with this application: <span className="font-medium break-words">{cvFileName}</span></>
            : "No CV file attached. Attach a PDF or Word file so the recruiter can read your CV."}
        </p>
        <input ref={fileInput} type="file" accept={resumeFileAccept} className="sr-only" onChange={pickCv} aria-label="Attach a CV file" />
        <Button type="button" size="sm" variant="secondary" loading={uploadCv.isPending} onClick={() => fileInput.current?.click()}>
          <Paperclip className="h-4 w-4" />
          {cvFileName ? "Replace" : "Attach CV"}
        </Button>
      </div>
      <label htmlFor={messageId} className="text-sm font-medium">Message to the recruiter <span className="font-normal text-muted">(optional)</span></label>
      <Textarea
        id={messageId}
        className="min-h-28 bg-surface"
        value={message}
        maxLength={3000}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="A few lines on why you fit this role."
      />
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel ? <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button> : null}
        <Button type="button" onClick={() => apply.mutate()} loading={apply.isPending} disabled={uploadCv.isPending}>
          <Send className="h-4 w-4" />
          Send application
        </Button>
      </div>
    </div>
  );
}
