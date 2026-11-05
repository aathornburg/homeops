-- Allow task foreign keys to reference both the household and member/project.
ALTER TABLE homeops.household_member
    ADD CONSTRAINT uq_household_member_household_member
        UNIQUE (household_id, household_member_id);

ALTER TABLE homeops.project
    ADD CONSTRAINT uq_project_household_project
        UNIQUE (household_id, project_id);

CREATE TABLE homeops.task (
    task_id UUID PRIMARY KEY,
    household_id UUID NOT NULL,
    assignee_id UUID NOT NULL,
    project_id UUID,

    title TEXT NOT NULL,
    instructions JSONB,

    status TEXT NOT NULL DEFAULT 'open',
    is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
    blocked_description TEXT,

    scheduled_date DATE,
    due_date DATE,

    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,

    CONSTRAINT ck_task_title_not_blank
      CHECK (length(trim(title)) > 0),

    CONSTRAINT ck_task_status
      CHECK (status IN ('open', 'completed', 'cancelled')),

    CONSTRAINT fk_task_household
      FOREIGN KEY (household_id)
          REFERENCES homeops.household (household_id),

    CONSTRAINT fk_task_assignee
      FOREIGN KEY (household_id, assignee_id)
          REFERENCES homeops.household_member (
                                               household_id, household_member_id
              ),

    CONSTRAINT fk_task_project
      FOREIGN KEY (household_id, project_id)
          REFERENCES homeops.project (
                                      household_id, project_id
              )
);

CREATE INDEX idx_task_household_assignee
    ON homeops.task (household_id, assignee_id);

CREATE INDEX idx_task_household_project
    ON homeops.task (household_id, project_id);

GRANT SELECT
    ON homeops.household,
      homeops.household_member,
      homeops.project
      TO homeops_app;

GRANT SELECT, INSERT, UPDATE
    ON homeops.task
    TO homeops_app;