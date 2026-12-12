-- NIS child-development website editorial alignment, 2026-12-12.
-- No school records, donor payments, finance balances, legal registration or credentials.
-- Run this only against the dedicated CDC Neon project and production branch.
-- Guard: existing copy must match before it is replaced. Later admin edits are preserved.
BEGIN;
WITH approved(key, previous_value, new_value) AS (
  VALUES
    ('hero_eyebrow', 'One Organisation. Multiple Pathways. One Goal.', 'Nipe International School · Child Development Centre'),
    ('hero_title', 'Nurturing Children. Empowering Communities. Transforming Futures.', 'Help build the future every child deserves.'),
    ('hero_text', 'Child Development Centre advances holistic child development through education, health, protection, empowerment, family support and community development.', 'Nipe International School (NIS) is a child development centre working to give learners a safe place to grow, explore technology and discover their abilities. We need donors, sponsors and committed partners to improve classrooms, create a modern ICT learning space and support the teachers who guide our children.'),
    ('about_intro', 'Child Development Centre is the parent NGO and umbrella child-development organisation.', 'At Nipe International School, child development means more than lessons in a classroom. We want children to learn in safety, experience technology and practical skills, and grow with the guidance of supported teachers. The institution seeks partners to help make that vision possible.'),
    ('school_description', 'Nipe International School is the education-focused institution established under the broader child-development mission of Child Development Centre.', 'Nipe International School (NIS) is a child development centre dedicated to meaningful learning, child wellbeing, creativity and practical opportunity.'),
    ('school_relationship', 'Nipe International School is the educational institution of Child Development Centre.', 'The school''s development mission depends on improved facilities, a modern ICT learning space and sustained support for its teachers.'),
    ('purpose', 'Holistic child development through coordinated pathways.', 'Help children learn, create and grow by strengthening NIS facilities, technology, practical skills and teaching conditions.'),
    ('tagline', 'Nurturing Children. Empowering Communities. Transforming Futures.', 'Growing children. Building better places to learn.')
)
UPDATE public.website_settings AS ws
   SET value = approved.new_value,
       updated_at = now()
  FROM approved
 WHERE ws.key = approved.key
   AND ws.value = approved.previous_value;

UPDATE public.school_profile
   SET description = 'Nipe International School (NIS) is a child development centre dedicated to meaningful learning, child wellbeing, creativity and practical opportunity.',
       relationship_description = 'The school''s development mission depends on improved facilities, a modern ICT learning space and sustained support for its teachers.',
       updated_at = now()
 WHERE school_name = 'Nipe International School'
   AND description = 'Nipe International School is the education-focused institution established under the broader child-development mission of Child Development Centre.'
   AND relationship_description = 'Nipe International School is the educational institution of Child Development Centre.';
COMMIT;
-- After application, read back the eight website_settings keys and school_profile;
-- verify with browser tests. Never edit payment instructions or authenticated records.
