BEGIN;

INSERT INTO homeops.household (household_id, name)
VALUES (
    '10000000-0000-0000-0000-000000000001',
    'Development household'
);

INSERT INTO homeops.household_member (
    household_member_id,
    household_id,
    display_name
)
VALUES (
    '20000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Alex'
);

INSERT INTO homeops.project (project_id, household_id, title)
VALUES (
    '30000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Home maintenance'
);

INSERT INTO homeops.task (
    task_id,
    household_id,
    assignee_id,
    project_id,
    title,
    instructions,
    scheduled_date
)
VALUES (
    '40000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000001',
    'Replace HVAC air filter',
    '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Use the spare filter on the utility-room shelf."}]}]}'::jsonb,
    CURRENT_DATE
);

COMMIT;