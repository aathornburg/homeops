CREATE TABLE homeops.task_dependency (
    prerequisite_task_id UUID NOT NULL,
    dependent_task_id UUID NOT NULL,

    CONSTRAINT pk_task_dependency
        PRIMARY KEY (prerequisite_task_id, dependent_task_id),
    CONSTRAINT ck_task_dependency_no_self_reference
        CHECK (prerequisite_task_id <> dependent_task_id),
    CONSTRAINT fk_task_dependency_prerequisite
        FOREIGN KEY (prerequisite_task_id)
        REFERENCES homeops.task (task_id) ON DELETE CASCADE,
    CONSTRAINT fk_task_dependency_dependent
        FOREIGN KEY (dependent_task_id)
        REFERENCES homeops.task (task_id) ON DELETE CASCADE
);

CREATE INDEX idx_task_dependency_dependent
    ON homeops.task_dependency (dependent_task_id);

GRANT SELECT, INSERT ON homeops.task_dependency TO homeops_app;
