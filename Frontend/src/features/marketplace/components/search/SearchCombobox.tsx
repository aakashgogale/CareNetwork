import {
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'

import type { Suggestion } from '@/features/marketplace/api/types'
import {
  readRecent,
  rememberSearch,
} from '@/features/marketplace/components/search/recentSearches'
import { useSuggestions } from '@/features/marketplace/hooks/queries'
import { getService, popularSearches } from '@/features/marketplace/lib/catalog'
import { normalize } from '@/features/marketplace/lib/search'
import {
  searchHref,
  suggestionHref,
} from '@/features/marketplace/lib/searchUrls'
import { Icon } from '@/shared/components/Icon'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { Avatar } from '@/shared/ui/Avatar'
import { Subheading } from '@/shared/ui/Subheading'

type Section = { title: string; items: Suggestion[] }

type SearchComboboxProps = {
  /** `inline` keeps the list open in the page flow (command palette); `popover` floats it under the input. */
  variant?: 'popover' | 'inline'
  defaultValue?: string
  placeholder?: string
  label?: string
  autoFocus?: boolean
  className?: string
  /** Override free-text submit (defaults to navigating to the search page). */
  onSubmitQuery?: (query: string) => void
  /** Called after any choice is made, e.g. to close the palette. */
  onDone?: () => void
}

const popular: Suggestion[] = popularSearches.map((item) => ({
  kind: 'service',
  id: `popular:${item.label}`,
  service: item.service,
  label: item.label,
  hint: getService(item.service).title,
}))

const groupTitles: Record<Suggestion['kind'], string> = {
  service: 'Care types',
  provider: 'Caregivers',
  location: 'Locations',
  query: 'Search',
}

/** Bolds the part of `label` that matches what the user typed. */
function highlight(label: string, query: string): ReactNode {
  const needle = normalize(query).trim()
  if (!needle) return label
  const index = normalize(label).indexOf(needle)
  if (index < 0) return label
  return (
    <>
      {label.slice(0, index)}
      <mark className="text-heading bg-transparent font-medium">
        {label.slice(index, index + needle.length)}
      </mark>
      {label.slice(index + needle.length)}
    </>
  )
}

function SuggestionIcon({
  suggestion,
  recent,
}: {
  suggestion: Suggestion
  recent: boolean
}) {
  if (suggestion.kind === 'provider')
    return <Avatar name={suggestion.label} photo={suggestion.photo} size="xs" />
  const icon = recent
    ? 'clock'
    : suggestion.kind === 'service'
      ? getService(suggestion.service).icon
      : suggestion.kind === 'location'
        ? 'pin'
        : 'search'
  return (
    <span className="rounded-btn bg-sand text-heading grid h-7 w-7 shrink-0 place-items-center">
      <Icon name={icon} size={15} />
    </span>
  )
}

/**
 * Search input with grouped autocomplete (care types, caregivers, locations),
 * following the WAI-ARIA 1.2 combobox pattern: the list is announced, arrow
 * keys move the active option, Enter chooses it, Escape closes.
 */
export function SearchCombobox({
  variant = 'popover',
  defaultValue = '',
  placeholder = 'Try “babysitter”, “elderly care” or a city',
  label = 'Search caregivers, care types and locations',
  autoFocus = false,
  className = '',
  onSubmitQuery,
  onDone,
}: SearchComboboxProps) {
  const navigate = useNavigate()
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(defaultValue)
  const [focused, setFocused] = useState(autoFocus)
  const [dismissed, setDismissed] = useState(false)
  const [active, setActive] = useState(-1)
  const [recent] = useState(readRecent)

  const query = useDebouncedValue(value, 120)
  const { data: suggestions = [], isFetching } = useSuggestions(query)
  const typing = value.trim().length > 0

  const sections = useMemo<Section[]>(() => {
    if (!typing) {
      return [
        ...(recent.length ? [{ title: 'Recent', items: recent }] : []),
        { title: 'Popular searches', items: popular },
      ]
    }
    const groups = new Map<string, Suggestion[]>()
    for (const suggestion of suggestions) {
      const title = groupTitles[suggestion.kind]
      groups.set(title, [...(groups.get(title) ?? []), suggestion])
    }
    return [...groups].map(([title, items]) => ({ title, items }))
  }, [typing, suggestions, recent])

  const options = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections],
  )
  const open =
    variant === 'inline' || (focused && !dismissed && options.length > 0)
  const listboxId = `${id}-listbox`
  const optionId = (index: number) => `${id}-option-${index}`

  const choose = (suggestion: Suggestion) => {
    rememberSearch(suggestion)
    setDismissed(true)
    inputRef.current?.blur()
    if (suggestion.kind === 'query' && onSubmitQuery)
      onSubmitQuery(suggestion.query)
    else navigate(suggestionHref(suggestion))
    onDone?.()
  }

  const submitText = () => {
    const text = value.trim()
    if (text)
      rememberSearch({
        kind: 'query',
        id: `query:${normalize(text).trim()}`,
        query: text,
        label: text,
        hint: 'Search',
      })
    setDismissed(true)
    inputRef.current?.blur()
    if (onSubmitQuery) onSubmitQuery(text)
    else navigate(searchHref(text ? { q: text } : {}))
    onDone?.()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setDismissed(false)
      if (!options.length) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((current) => {
        const next = current + step
        if (next >= options.length) return -1
        if (next < -1) return options.length - 1
        return next
      })
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const option = open ? options[active] : undefined
      if (option) choose(option)
      else submitText()
    } else if (event.key === 'Escape' && variant === 'popover' && open) {
      event.preventDefault()
      event.stopPropagation()
      setDismissed(true)
      setActive(-1)
    }
  }

  let index = -1

  return (
    <div className={`relative ${className}`}>
      <form
        action={searchHref()}
        className="relative"
        onSubmit={(event) => {
          event.preventDefault()
          submitText()
        }}
        role="search"
      >
        <Icon
          className="text-body pointer-events-none absolute top-1/2 left-4 -translate-y-1/2"
          name="search"
          size={18}
        />
        <input
          aria-activedescendant={
            open && active >= 0 ? optionId(active) : undefined
          }
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-label={label}
          autoComplete="off"
          autoFocus={autoFocus}
          className="rounded-btn border-stroke text-heading placeholder:text-body/55 focus:border-heading h-13 w-full border bg-white pr-24 pl-11 text-[1rem] transition-[border-color,box-shadow] duration-200 outline-none focus:shadow-[0_0_0_3px_rgba(34,34,34,0.08)] [&::-webkit-search-cancel-button]:hidden"
          enterKeyHint="search"
          name="q"
          onBlur={() => setFocused(false)}
          onChange={(event) => {
            setValue(event.target.value)
            setActive(-1)
            setDismissed(false)
          }}
          onFocus={() => {
            setFocused(true)
            setDismissed(false)
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          ref={inputRef}
          role="combobox"
          spellCheck={false}
          type="search"
          value={value}
        />
        <div className="absolute inset-y-0 right-1.5 flex items-center gap-1">
          {isFetching && typing && (
            <span
              aria-hidden="true"
              className="border-body/40 mr-1 h-3.5 w-3.5 animate-spin rounded-full border-2 border-r-transparent"
            />
          )}
          {typing && (
            <button
              aria-label="Clear search"
              className="rounded-btn text-body hover:text-heading hover:bg-cream-dark grid h-9 w-9 place-items-center transition-colors"
              onClick={() => {
                setValue('')
                setActive(-1)
                inputRef.current?.focus()
              }}
              onMouseDown={(event) => event.preventDefault()}
              type="button"
            >
              <Icon name="close" size={15} />
            </button>
          )}
          <button
            aria-label="Search"
            className="rounded-btn bg-charcoal grid h-10 w-10 place-items-center text-white transition-colors hover:bg-black"
            onMouseDown={(event) => event.preventDefault()}
            type="submit"
          >
            <Icon name="arrowRight" size={16} />
          </button>
        </div>
      </form>

      {open && (
        <div
          className={
            variant === 'popover'
              ? 'rounded-card border-stroke absolute inset-x-0 top-full z-30 mt-2 max-h-[min(26rem,60vh)] overflow-y-auto overscroll-contain border bg-white p-1.5 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)]'
              : 'mt-3'
          }
          data-lenis-prevent
          id={listboxId}
          onMouseDown={(event) => event.preventDefault()}
          role="listbox"
          aria-label="Suggestions"
        >
          {sections.map((section) => (
            <div
              aria-labelledby={`${id}-${section.title}`}
              key={section.title}
              role="group"
            >
              <Subheading className="text-body/70 block px-3 pt-3 pb-1.5">
                <span id={`${id}-${section.title}`}>{section.title}</span>
              </Subheading>
              {section.items.map((suggestion) => {
                index += 1
                const position = index
                const isActive = position === active
                return (
                  <div
                    aria-selected={isActive}
                    className={`rounded-btn flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors ${isActive ? 'bg-cream-dark' : 'hover:bg-cream-dark/70'}`}
                    id={optionId(position)}
                    key={suggestion.id}
                    onClick={() => choose(suggestion)}
                    onMouseMove={() =>
                      active !== position && setActive(position)
                    }
                    role="option"
                  >
                    <SuggestionIcon
                      recent={section.title === 'Recent'}
                      suggestion={suggestion}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="text-heading block truncate text-[0.92rem]">
                        {highlight(suggestion.label, value)}
                      </span>
                      <span className="text-body/80 block truncate text-[0.78rem]">
                        {suggestion.hint}
                      </span>
                    </span>
                    {isActive && (
                      <Icon
                        className="text-body shrink-0"
                        name="cornerRight"
                        size={14}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          ))}
          {typing && !isFetching && suggestions.length === 0 && (
            <p className="text-body px-3 py-4 text-[0.9rem]">
              Press Enter to search for “{value.trim()}”.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
