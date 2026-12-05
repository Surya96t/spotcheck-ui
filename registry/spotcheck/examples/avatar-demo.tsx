import { Avatar, AvatarGroup } from "@/registry/spotcheck/components/spotcheck/avatar"

const REVIEWERS = ["Mira Okafor", "Tomas Ruiz", "Lena Park", "eval-bot", "Ishaan Rao"]

export function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-end gap-6">
      <div className="flex items-end gap-3">
        <Avatar name="Mira Okafor" size="lg" />
        <Avatar name="Tomas Ruiz" />
        <Avatar name="eval-bot" size="sm" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="spotcheck-label">Reviewers · run 4812</span>
        <AvatarGroup>
          {REVIEWERS.map((name) => (
            <Avatar key={name} name={name} size="sm" />
          ))}
        </AvatarGroup>
      </div>
    </div>
  )
}
