-- DEMO placeholders only. Replace with real entries after checking official sources.
insert into schemes(name,category,benefits,eligibility,application_process,audience,status) values
('Demo Scholarship Scheme (placeholder)','Education','Demo text - replace with verified benefits.','Demo text - replace with verified eligibility.','Apply via the official portal once verified.','{Student}','demo'),
('Demo Farmer Support Scheme (placeholder)','Agriculture','Demo text - replace with verified benefits.','Demo text - replace with verified eligibility.','Apply via the official portal once verified.','{Farmer}','demo');
insert into scheme_documents(scheme_id,name) select id,d from schemes, unnest(array['Aadhaar card (demo)','Residence proof (demo)','Bank passbook (demo)']) d;
insert into opportunities(title,type,description,status) values('Demo Skill Training Program (placeholder)','Skill Development','Demo text - not a real opening.','demo');
