/**
 * Holds editable settings for the public Hiring posts browse page (/hiring-posts). Defines page size, search fields and placeholder, default explore chips, filter groups, skill count on cards, and sort options.
 *
 * Calls: nothing from this project
 * Used by:
 *   - features/hiring/components/browse/hiring-post-result-card.tsx
 *   - features/hiring/components/browse/hiring-posts-page.tsx
 *   - features/hiring/utils/hiring-posts-browse.ts
 *   - features/hiring/components/my-posts/my-hiring-posts-page.tsx
 *   - features/jobs/config/welcome.ts
 */

// @find hiring-posts page config logic [all] — every adjustable value of this page
/**
 * PAGE CONFIG: /hiring-posts (public list of open roles)
 *
 * Everything on this page that can be changed without touching the page code.
 * Safe edits: remove a line, reorder lines, change a label or a number.
 * Adding a NEW value (a new level, a new sort, a new search field) also needs the backend to accept it:
 * the backend answers 400 to values it does not know (see the note on each item).
 */
export const hiringPostsConfig = {
  /** Roles per page. Backend limit: 1–100 (pageSize in PaginationDto). */
  pageSize: 10,

  search: {
    /**
     * Grey hint text in EVERY hiring post search box: this page, "My hiring posts" and the home page.
     * It names exactly what the keyword is searched in (the fields below), so keep the two in step.
     */
    placeholder: 'Search by title, company, skill, or location',
    /**
     * Fields the keyword is searched in. Remove a line to stop searching that field.
     * Allowed by the backend (and searched by "My hiring posts", which sends no list): title, companyName,
     * recruiterName (the poster, shown when a post has no company name), skills, location
     * (HIRING_POST_SEARCH_FIELDS in NestjsBE hiring-post-query.dto.ts). Description and requirements are not searched.
     */
    fields: [
      'title',
      'companyName',
      'recruiterName',
      'skills',
      'location',
    ],
    /** Show the "Location" picker inside the search bar (wide screens). */
    showLocationBox: true,
  },

  /** Quick search chips under the search bar, used until the backend says which occupations have the most roles. */
  exploreChips: ['Software developer', 'Data analyst', 'Product manager', 'Graphic designer'],

  filters: {
    /** "Experience level" group. Values must be Junior, Mid or Senior (backend HIRING_POST_LEVELS). */
    level: {
      show: true,
      title: 'Experience level',
      values: ['Junior', 'Mid', 'Senior'],
    },
    /** "Employment type" group. Values are free text in the database (matched ignoring case). */
    employmentType: {
      show: true,
      title: 'Employment type',
      values: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'],
      /** Also list other types that posts actually use. false = only the values above. */
      alsoShowTypesFoundInPosts: true,
    },
    /** "Location" group: the most common locations of open posts. */
    location: {
      show: true,
      title: 'Location',
      /** How many locations are listed in the filter column. */
      maxChoices: 5,
    },
  },

  /**
   * Skill badges on each post card in the list (for example CSS, Figma, Vue.js). Any number works, the rest
   * show as "+N more". The opened post (panel and post page) always lists every skill.
   */
  skillsShownOnCard: 6,

  /**
   * The "Sort" menu, in this order. Remove a line to hide that choice.
   * Allowed by the backend: newest, oldest, closing_soon, salary_high (HIRING_POST_SORTS).
   * A NEW sort needs 3 places: here, hiringPostSorts in src/shared/api/endpoints/hiring-posts.ts, and the
   * backend (HIRING_POST_SORTS + HIRING_POST_ORDER). A test fails when this list and hiringPostSorts disagree.
   */
  sorts: [
    { value: 'newest', label: 'Newest' },
    { value: 'oldest', label: 'Oldest' },
    { value: 'closing_soon', label: 'Closing soon' },
    { value: 'salary_high', label: 'Highest salary' },
  ],
} as const
