-- Tests for the shared building blocks of the `agreement` schema (migrations/20261109115247_
-- content_store.sql), which stay after the reset: the two lists kept columns use (`category` and
-- `location`), the text, size and preview types (`one_line`, `plain_text`, `pixels` and
-- `placeholder`) and the check on hidden characters they share (`passes_code_checks`). The
-- hand-over agreement's own package and its tests are gone, so this file pins every value the
-- kept columns rely on, copied from that migration. Run by the "Database check" on every pull
-- request against a fresh database built from the migrations. Rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(41);

-- ---------------------------------------------------------------------------------------------
-- The lists: their labels, in order.
-- ---------------------------------------------------------------------------------------------

select is(
  enum_range(null::agreement.category)::text[],
  array['crypto', 'finance', 'business', 'ai', 'sports', 'politics', 'entertainment', 'general'],
  'agreement.category holds its eight categories, in order'
);

select is(
  enum_range(null::agreement.location)::text[],
  array['global', 'india', 'mumbai', 'delhi-ncr', 'bengaluru'],
  'agreement.location holds its five places, in order'
);

-- ---------------------------------------------------------------------------------------------
-- one_line: at most 300 characters, one line, no hidden characters.
-- ---------------------------------------------------------------------------------------------

select lives_ok(
  $$ select repeat('a', 300)::agreement.one_line $$,
  'one_line: 300 characters pass'
);

select throws_ok(
  $$ select repeat('a', 301)::agreement.one_line $$,
  '23514', 'value for domain agreement.one_line violates check constraint "one_line_length"',
  'one_line: 301 characters fail on the length'
);

select throws_ok(
  $$ select ('a' || chr(10) || 'b')::agreement.one_line $$,
  '23514', 'value for domain agreement.one_line violates check constraint "one_line_pattern"',
  'one_line: a line break fails on the pattern'
);

select throws_ok(
  $$ select (' a')::agreement.one_line $$,
  '23514', 'value for domain agreement.one_line violates check constraint "one_line_pattern"',
  'one_line: a space at the start fails on the pattern'
);

-- A tag character (U+E0041) is in no BMP range the pattern lists, so only the code check holds it.
select throws_ok(
  $$ select ('a' || chr(917569))::agreement.one_line $$,
  '23514', 'value for domain agreement.one_line violates check constraint "one_line_code_checks"',
  'one_line: a hidden character the pattern doesn''t list fails the code check'
);

-- Two variation selectors in a row (U+FE0E and U+FE0F are not in the pattern's list either).
select throws_ok(
  $$ select ('a' || chr(65038) || chr(65039))::agreement.one_line $$,
  '23514', 'value for domain agreement.one_line violates check constraint "one_line_code_checks"',
  'one_line: two variation selectors in a row fail the code check'
);

select lives_ok(
  $$ select ('Mumbai ' || chr(128105) || chr(8205) || chr(128187))::agreement.one_line $$,
  'one_line: a joiner between two emoji passes'
);

-- ---------------------------------------------------------------------------------------------
-- plain_text: at most 5,000 characters, new lines inside but never at either end.
-- ---------------------------------------------------------------------------------------------

select lives_ok(
  $$ select repeat('a', 5000)::agreement.plain_text $$,
  'plain_text: 5,000 characters pass'
);

select throws_ok(
  $$ select repeat('a', 5001)::agreement.plain_text $$,
  '23514', 'value for domain agreement.plain_text violates check constraint "plain_text_length"',
  'plain_text: 5,001 characters fail on the length'
);

select lives_ok(
  $$ select ('first' || chr(10) || 'second' || chr(10) || chr(10) || 'third')::agreement.plain_text $$,
  'plain_text: line breaks inside pass'
);

select throws_ok(
  $$ select (chr(10) || 'a')::agreement.plain_text $$,
  '23514', 'value for domain agreement.plain_text violates check constraint "plain_text_pattern"',
  'plain_text: a line break at the start fails'
);

-- A line break at the end fails the code check and the pattern both; either way it is a check
-- violation of this domain.
select throws_ok(
  $$ select ('a' || chr(10))::agreement.plain_text $$,
  '23514', null,
  'plain_text: a line break at the end fails'
);

select throws_ok(
  $$ select ('a' || chr(917569))::agreement.plain_text $$,
  '23514', 'value for domain agreement.plain_text violates check constraint "plain_text_code_checks"',
  'plain_text: a hidden character fails the code check'
);

-- ---------------------------------------------------------------------------------------------
-- pixels: a whole number from 1 to 10,000.
-- ---------------------------------------------------------------------------------------------

select lives_ok($$ select 1::agreement.pixels $$, 'pixels: 1 passes');
select lives_ok($$ select 10000::agreement.pixels $$, 'pixels: 10,000 passes');

select throws_ok(
  $$ select 0::agreement.pixels $$,
  '23514', 'value for domain agreement.pixels violates check constraint "pixels_range"',
  'pixels: 0 fails'
);

select throws_ok(
  $$ select 10001::agreement.pixels $$,
  '23514', 'value for domain agreement.pixels violates check constraint "pixels_range"',
  'pixels: 10,001 fails'
);

-- ---------------------------------------------------------------------------------------------
-- placeholder: base64, 16 to 100 characters.
-- ---------------------------------------------------------------------------------------------

select lives_ok(
  $$ select repeat('A', 16)::agreement.placeholder $$,
  'placeholder: 16 characters of base64 pass'
);

select lives_ok(
  $$ select repeat('A', 100)::agreement.placeholder $$,
  'placeholder: 100 characters of base64 pass'
);

select lives_ok(
  $$ select (repeat('Ab+/', 3) || 'Ab==')::agreement.placeholder $$,
  'placeholder: base64 with its padding passes'
);

select throws_ok(
  $$ select repeat('A', 15)::agreement.placeholder $$,
  '23514', 'value for domain agreement.placeholder violates check constraint "placeholder_length"',
  'placeholder: 15 characters fail'
);

select throws_ok(
  $$ select repeat('A', 101)::agreement.placeholder $$,
  '23514', 'value for domain agreement.placeholder violates check constraint "placeholder_length"',
  'placeholder: 101 characters fail'
);

select throws_ok(
  $$ select (repeat('A', 15) || '!')::agreement.placeholder $$,
  '23514', 'value for domain agreement.placeholder violates check constraint "placeholder_pattern"',
  'placeholder: a character outside base64 fails'
);

select throws_ok(
  $$ select (repeat('A', 13) || '===')::agreement.placeholder $$,
  '23514', 'value for domain agreement.placeholder violates check constraint "placeholder_pattern"',
  'placeholder: three padding marks fail'
);

-- ---------------------------------------------------------------------------------------------
-- passes_code_checks: no invisible character, no stacked variation selectors, a joiner only
-- inside an emoji, no new line at the very end.
-- ---------------------------------------------------------------------------------------------

select is(agreement.passes_code_checks('plain text'), true, 'passes_code_checks: plain text passes');
select is(agreement.passes_code_checks(''), true, 'passes_code_checks: empty text passes');
select is(agreement.passes_code_checks('a' || chr(10) || 'b'), true,
  'passes_code_checks: a new line inside passes');
select is(agreement.passes_code_checks(chr(10084) || chr(65039)), true,
  'passes_code_checks: one variation selector after an emoji passes');
select is(agreement.passes_code_checks(chr(128105) || chr(8205) || chr(128187)), true,
  'passes_code_checks: a joiner between two emoji passes');
select is(agreement.passes_code_checks(null), null, 'passes_code_checks: null gives null');

select is(agreement.passes_code_checks('a' || chr(917569)), false,
  'passes_code_checks: a tag character fails');
select is(agreement.passes_code_checks('a' || chr(983040)), false,
  'passes_code_checks: a private-use character in another plane fails');
select is(agreement.passes_code_checks('a' || chr(65038) || chr(65039)), false,
  'passes_code_checks: two variation selectors in a row fail');
select is(agreement.passes_code_checks(chr(8205) || chr(128187)), false,
  'passes_code_checks: a joiner at the start fails');
select is(agreement.passes_code_checks(chr(128187) || chr(8205)), false,
  'passes_code_checks: a joiner at the end fails');
select is(agreement.passes_code_checks(chr(128187) || chr(8205) || chr(8205) || chr(128105)), false,
  'passes_code_checks: two joiners in a row fail');
select is(agreement.passes_code_checks('a' || chr(8205) || chr(128187)), false,
  'passes_code_checks: a joiner next to a plain character fails');
select is(agreement.passes_code_checks('a' || chr(10)), false,
  'passes_code_checks: a new line at the very end fails');

-- ---------------------------------------------------------------------------------------------
-- Who can reach the schema (kept from the content store's own test, which went with the store).
-- ---------------------------------------------------------------------------------------------

select is_empty(
  $$ select format('%s: %s on schema %I', a.grantee::regrole, a.privilege_type, n.nspname)
     from pg_catalog.pg_namespace n
     cross join lateral aclexplode(n.nspacl) a
     where n.nspname = 'agreement' and a.grantee <> n.nspowner $$,
  'no role but their owner can reach the schema agreement'
);

select * from finish();
rollback;
