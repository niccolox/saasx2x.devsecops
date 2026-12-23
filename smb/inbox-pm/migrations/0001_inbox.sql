CREATE TABLE tasks (
 id TEXT PRIMARY KEY, source TEXT NOT NULL UNIQUE, thread TEXT NOT NULL,
 sender TEXT NOT NULL, subject TEXT NOT NULL, excerpt TEXT NOT NULL,
 project TEXT NOT NULL, title TEXT NOT NULL, owner TEXT NOT NULL, due TEXT NOT NULL,
 priority TEXT NOT NULL CHECK(priority IN ('High','Normal','Low')),
 state TEXT NOT NULL CHECK(state IN ('Review','Ready','Doing','Blocked','Done','Dismissed')),
 reason TEXT NOT NULL, actor TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
 updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX tasks_updated ON tasks(updated DESC);
CREATE INDEX tasks_thread ON tasks(thread);
CREATE TABLE history (
 task TEXT NOT NULL, version INTEGER NOT NULL, state TEXT NOT NULL,
 actor TEXT NOT NULL, changed TEXT NOT NULL, snapshot TEXT NOT NULL,
 PRIMARY KEY(task,version)
);
CREATE TRIGGER creation AFTER INSERT ON tasks BEGIN
 INSERT INTO history VALUES(new.id,new.version,new.state,new.actor,new.updated,
 json_object('project',new.project,'title',new.title,'owner',new.owner,'due',new.due,'priority',new.priority));
END;
CREATE TRIGGER revision AFTER UPDATE ON tasks BEGIN
 INSERT INTO history VALUES(new.id,new.version,new.state,new.actor,new.updated,
 json_object('project',new.project,'title',new.title,'owner',new.owner,'due',new.due,'priority',new.priority));
END;
