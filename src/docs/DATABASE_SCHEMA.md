# Database Schema & Access-Control Specification
## Platform: হ্যালো! সবার আগে বাংলাদেশ (Hello! Bangladesh First)

### 1. Core Relational / Document Entities

1. **`users` / `members`**
   - `id` (PK, UUID)
   - `full_name`, `email` (unique), `mobile` (unique), `password_hash`
   - `profession`, `organization`, `district`, `bio`, `avatar_url`
   - `role`: `'member' | 'moderator' | 'issue_steward' | 'admin'`
   - `status`: `'pending' | 'approved' | 'rejected' | 'suspended'`
   - `verified` (boolean), `credential_summary` (text)
   - `skills` (string[] / join table `member_skills`)
   - `created_at`, `updated_at`

2. **`member_affiliations` & `member_portfolio_items`**
   - `id` (PK), `member_id` (FK -> `members.id`)
   - `title`, `organization`, `period`, `is_primary` (for affiliations)
   - `project_title`, `role`, `year`, `outcome` (for portfolio)

3. **`posts` & `post_permissions`**
   - `posts`: `id`, `author_id` (FK), `group_id` (nullable FK), `title`, `content`, `category`, `region_tag`, `image_url`, `created_at`
   - `post_permissions` (1-to-1 with `posts`):
     - `view_scope`: `'public' | 'all_members' | 'verified_only' | 'selected_groups' | 'selected_members'`
     - `comment_scope`: `'none' | 'author_only' | 'all_members' | 'verified_only' | 'selected_groups' | 'selected_members'`
     - `solution_scope`: `'all_members' | 'verified_only' | 'selected_groups' | 'selected_members'`
     - `discussion_scope`: `'all_members' | 'verified_only' | 'selected_groups' | 'selected_members'`
     - `allowed_group_ids` (per scope), `allowed_member_ids` (per scope)

4. **`civic_issues` & `issue_solutions`**
   - `civic_issues`: `id`, `reporter_id` (FK), `title`, `description`, `scope` (`জাতীয় | আঞ্চলিক | স্থানীয়`), `category`, `sub_category`, `district`, `location_detail`, `status` (`reported | under_discussion | solution_proposed | in_progress | resolved | closed`), `documents` (JSONB/string[]), `support_count`
   - `issue_solutions`: `id`, `issue_id` (FK), `author_id` (FK), `title`, `plan`, `estimated_timeline`, `votes`

5. **`community_groups` & `group_memberships`**
   - `community_groups`: `id`, `name`, `type`, `region_or_focus`, `description`, `created_at`
   - `group_memberships`: `group_id`, `member_id`, `group_role` (`admin | moderator | member`)

6. **`campaigns`, `poll_options`, `campaign_votes`, `campaign_suggestions`**
   - `campaigns`: `id`, `creator_id`, `kind` (`campaign | poll | survey`), `title`, `description`, `district`, `target_participants`, `deadline`, `status`
   - `poll_options` & `campaign_votes` (unique constraint `(campaign_id, member_id)` to prevent duplicate votes)

7. **`direct_messages`, `connection_requests`, `user_blocks`**
   - `direct_messages`: `id`, `sender_id`, `receiver_id`, `content`, `read`, `created_at`
   - `connection_requests`: `id`, `from_member_id`, `to_member_id`, `note`, `status`
   - `user_blocks`: `blocker_id`, `blocked_id` (unique composite PK)

8. **`content_reports`, `moderation_appeals`, `moderation_audit_logs`**
   - Immutable audit trail recording `moderator_id`, `action_type`, `target_type`, `target_id`, `note`, `created_at`.

---

### 2. Access-Control Requirements (RBAC + ABAC)

1. **Authentication & Verification Gate**:
   - Unapproved (`status = 'pending'`) and suspended (`status = 'suspended'`) accounts cannot publish posts, report issues, vote, or message other members.
2. **Independent Post Permission Enforcement (Server-Side)**:
   - Every `GET /posts/:id` checks `post_permissions.view_scope` and verifies the requester is not blocked by `author_id`.
   - Every `POST /posts/:id/comments` independently checks `post_permissions.comment_scope` — read access NEVER implies comment access.
3. **Neutrality & Anti-Privilege Rule**:
   - Roles are strictly functional (`member`, `moderator`, `issue_steward`, `admin`). No political party or faction role exists in the schema.
4. **Privacy & Data Minimization**:
   - `email` and `mobile` are never exposed on public member directory endpoints; only visible to the account owner and authorized `admin` reviewers during verification.
5. **Transparent & Appealable Governance**:
   - Any suspension or content removal requires a non-empty `note` written to `moderation_audit_logs`, and automatically grants the affected member permission to submit a `moderation_appeal`.

---

### 3. Extended Intelligence, Trust, Knowledge Graph, Projects & AI Entities (Modules 21–25)

9. **`verification_records`, `verification_appeals`, `fraud_identity_reports`, `verification_audit_logs`**
   - `verification_records`: `id`, `member_id` (FK), `level` (`1..4`), `category` (`identity | professional | education | organization | portfolio`), `credential_title`, `issuing_authority`, `masked_document_ref` (raw NID/passport numbers are stored encrypted in a restricted vault and never returned to public queries), `status`, `verified_at`, `expires_at`.
10. **`member_privacy_settings`**
    - `member_id` (PK), `profile_visibility`, `show_credentials_publicly`, `consent_to_expert_matching`, `consent_to_anonymized_analytics`, `allow_direct_messages`.
11. **`knowledge_nodes` & `knowledge_edges`**
    - Entities connecting `person`, `institution`, `industry`, `skill`, `research`, and `challenge` nodes. Expert recommendations filter strictly on `consent_to_expert_matching = true`.
12. **`development_projects`, `project_milestones`, `project_observations`**
    - `development_projects`: public reference metadata (`title`, `sector`, `division`, `district`, `published_budget_cr_bdt`, `implementing_org`, `contractor_name`, `source_reference`, `admin_verified`).
    - `project_observations`: community feedback separated cleanly from `official_response` records.
13. **`ai_audit_logs`, `ai_human_review_queue`, `ai_governance_config`**
    - Immutable log of server-side AI requests (`feature`, `user_id`, `input_summary`, `human_approval_status`).
    - Sensitive administrative actions (`moderation_suggestion`, `duplicate_merge`, `verification_flag`) enter `ai_human_review_queue` and require explicit human administrator approval before state mutation.

