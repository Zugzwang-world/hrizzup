import type { record } from '../../../records/content/blog-post-list/v1.ts';
import { each, SlotLink, SlotText, type ViewProps } from '../../../render/slot.tsx';

/**
 * `content/blog-post-list` version 1, transcribed from the kit's markup. This is the server's markup, which the
 * behaviour (behaviours/content/blog-post-list/v1.ts) makes filterable after hydration. The filter's buttons
 * come from the posts, not a slot: "all", then each distinct tag in code-point order, `#<tag>`; with no tag at
 * all the filter group is left out. A post's `data-tags` is its tags joined by single spaces, and its tag line
 * is left out when it has none. Fixed in version 1: the bar's dots, `$ `, the cursor, "all" and the label
 * "Filter posts by tag". The heading's ID is `ik-bpl-title`, made unique by the instance.
 */
export function View({ slots, root, id }: ViewProps<typeof record>) {
  const tags = [...new Set(slots.posts.flatMap((post) => post.tags))].sort();
  return (
    <section className="ik-blog-post-list" aria-labelledby={id('ik-bpl-title')} {...root}>
      <header className="ik-blog-post-list__bar">
        <span aria-hidden="true">● ● ●</span> <span>{slots.window_title}</span>
      </header>
      <div className="ik-blog-post-list__body">
        <h2 className="ik-blog-post-list__title" id={id('ik-bpl-title')}>
          <span aria-hidden="true">{'$ '}</span>
          {slots.title}
          <span className="ik-blog-post-list__cursor" aria-hidden="true">
            _
          </span>
        </h2>
        {tags.length > 0 ? (
          // biome-ignore lint/a11y/useSemanticElements: the kit's own markup, transcribed as it is (design, 10.3)
          <div className="ik-blog-post-list__filters" role="group" aria-label="Filter posts by tag">
            <button type="button" data-tag="all" aria-pressed="true">
              all
            </button>
            {each(tags, (tag) => (
              <>
                {' '}
                <button type="button" data-tag={tag} aria-pressed="false">
                  {`#${tag}`}
                </button>
              </>
            ))}
          </div>
        ) : null}
        <p className="ik-blog-post-list__count" role="status" />
        <ol className="ik-blog-post-list__posts">
          {each(slots.posts, (post) => (
            <li className="ik-blog-post-list__post" data-tags={post.tags.join(' ')}>
              <time dateTime={post.date}>{post.date}</time>
              <div>
                <h3>
                  <SlotLink value={post.href}>{post.title}</SlotLink>
                </h3>
                {post.excerpt !== '' ? (
                  <p>
                    <SlotText value={post.excerpt} />
                  </p>
                ) : null}
                {post.tags.length > 0 ? (
                  <span className="ik-blog-post-list__tags">
                    {each(post.tags, (tag, index) => (
                      <>
                        {index > 0 ? ' ' : null}
                        <b>{`#${tag}`}</b>
                      </>
                    ))}
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
