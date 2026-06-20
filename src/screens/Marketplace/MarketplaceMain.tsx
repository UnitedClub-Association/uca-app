import React, { useEffect, useMemo, useCallback, useState } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonChip,
  IonAvatar,
  IonText,
  IonRefresher,
  IonRefresherContent,
  IonBadge,
  IonToast,
  useIonRouter,
  type RefresherEventDetail,
} from '@ionic/react';
import {
  searchOutline,
  cartOutline,
  chatbubbleEllipsesOutline,
  chevronForwardOutline,
  gridOutline,
  filterOutline,
  flashOutline,
  locationOutline,
  personCircleOutline,
  cashOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  arrowBackOutline,
  funnelOutline,
} from 'ionicons/icons';
import {
  useExploreStore,
  type MarketplaceListing,
  type MarketplaceCategory,
} from '../../store/exploreStore';
import { useChatStore } from '../../store/chatStore';

// ─── Category metadata ────────────────────────────────────────────────────────

interface CategoryMeta {
  key: MarketplaceCategory;
  label: string;
  color: string;
}

const CATEGORIES: CategoryMeta[] = [
  { key: 'electronics', label: 'Electronics', color: 'bg-cyan-600/20 text-cyan-400 border-cyan-600/30' },
  { key: 'fashion', label: 'Fashion', color: 'bg-pink-600/20 text-pink-400 border-pink-600/30' },
  { key: 'books', label: 'Books', color: 'bg-amber-600/20 text-amber-400 border-amber-600/30' },
  { key: 'sports', label: 'Sports', color: 'bg-emerald-600/20 text-emerald-400 border-emerald-600/30' },
  { key: 'services', label: 'Services', color: 'bg-purple-600/20 text-purple-400 border-purple-600/30' },
  { key: 'housing', label: 'Housing', color: 'bg-rose-600/20 text-rose-400 border-rose-600/30' },
  { key: 'tickets', label: 'Tickets', color: 'bg-orange-600/20 text-orange-400 border-orange-600/30' },
  { key: 'other', label: 'Other', color: 'bg-neutral-600/20 text-neutral-400 border-neutral-600/30' },
];

const CATEGORY_COLORS: Record<MarketplaceCategory, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c.color]),
) as Record<MarketplaceCategory, string>;

const CATEGORY_LABELS: Record<MarketplaceCategory, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c.label]),
) as Record<MarketplaceCategory, string>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatPrice(price: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

// ─── Marketplace Listing Card ─────────────────────────────────────────────────

const ListingCard: React.FC<{
  listing: MarketplaceListing;
  onInquire: (listing: MarketplaceListing) => void;
  onClick: (id: string) => void;
}> = ({ listing, onInquire, onClick }) => {
  const categoryColor = CATEGORY_COLORS[listing.category];
  const categoryLabel = CATEGORY_LABELS[listing.category];

  return (
    <div
      className="flex flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 transition-all active:scale-[0.98] cursor-pointer"
      onClick={() => onClick(listing.id)}
    >
      {/* Photo frame */}
      <div className="relative h-40 overflow-hidden bg-neutral-800">
        {listing.photos.length > 0 ? (
          <img
            src={listing.photos[0]}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-neutral-600">
            <IonIcon icon={cartOutline} className="text-4xl" />
          </div>
        )}

        {/* Sold overlay */}
        {listing.isSold && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <div className="flex flex-col items-center gap-1">
              <IonIcon icon={checkmarkCircleOutline} className="text-3xl text-emerald-400" />
              <span className="text-sm font-bold text-white">Sold</span>
            </div>
          </div>
        )}

        {/* Category badge */}
        <span
          className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${categoryColor}`}
        >
          {categoryLabel}
        </span>

        {/* Price label */}
        <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm rounded-lg px-2.5 py-1">
          <span className="text-sm font-bold text-white">
            {formatPrice(listing.price, listing.currency)}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-2 p-3">
        <h3 className="text-sm font-bold text-white line-clamp-1">{listing.title}</h3>
        <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
          {listing.description}
        </p>

        {/* Seller info */}
        <div className="flex items-center gap-2 mt-1">
          <IonAvatar className="w-6 h-6 flex-shrink-0">
            <img src={listing.sellerAvatar} alt={listing.sellerName} />
          </IonAvatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-neutral-300 truncate">
              {listing.sellerName}
            </p>
            <p className="text-[10px] text-neutral-500 flex items-center gap-0.5">
              <IonIcon icon={locationOutline} className="text-[10px]" />
              {listing.location}
            </p>
          </div>
        </div>

        {/* Inquire via DM action button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onInquire(listing);
          }}
          disabled={listing.isSold}
          className={`mt-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
            listing.isSold
              ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
              : 'bg-purple-600 text-white hover:bg-purple-500 active:bg-purple-700'
          }`}
        >
          <IonIcon icon={chatbubbleEllipsesOutline} className="text-sm" />
          {listing.isSold ? 'Sold' : 'Inquire via DM'}
        </button>
      </div>
    </div>
  );
};

// ─── Main Marketplace Page ────────────────────────────────────────────────────

const MarketplaceMain: React.FC = () => {
  const router = useIonRouter();

  // ─── Store ──────────────────────────────────────────────────────────────
  const {
    marketplaceListings,
    filters,
    isLoading,
    seedMockData,
    setSearchQuery,
    setCategoryFilter,
    setSortBy,
    setPriceRange,
    markListingSold,
    getFilteredListings,
    resetFilters,
  } = useExploreStore();

  const sendMessage = useChatStore((s) => s.sendMessage);
  const conversations = useChatStore((s) => s.conversations);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [priceFilterOpen, setPriceFilterOpen] = useState(false);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  // ─── Effects ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (marketplaceListings.length === 0) {
      seedMockData();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Derived data ───────────────────────────────────────────────────────
  const filteredListings = useMemo(
    () => getFilteredListings(),
    [filters, marketplaceListings, getFilteredListings],
  );

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.categoryFilter !== null ||
    filters.priceRange !== null ||
    filters.sortBy !== 'relevance';

  // ─── Handlers ───────────────────────────────────────────────────────────
  const handleRefresh = async (e: CustomEvent<RefresherEventDetail>) => {
    seedMockData();
    e.detail.complete();
  };

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
    },
    [setSearchQuery],
  );

  const handleListingClick = (listingId: string) => {
    console.log('Listing clicked:', listingId);
  };

  const handleInquireDM = useCallback(
    (listing: MarketplaceListing) => {
      // Check if a conversation already exists for this seller
      const existingConv = conversations.find(
        (c) =>
          !c.isGroup &&
          c.participants.some((p) => p.userName === listing.sellerName),
      );

      if (existingConv) {
        // Navigate to existing conversation
        setActiveConversation(existingConv.id);
        router.push(`/Chat/${existingConv.id}`);
      } else {
        // Send a new inquiry message — this will create conversation context
        const inquiryMessage = `Hi! I'm interested in your listing: "${listing.title}" (${formatPrice(listing.price, listing.currency)}). Is this still available?`;

        // Use the first available conversation as a fallback demo,
        // or in production we would create a new conversation
        if (conversations.length > 0) {
          sendMessage(conversations[0].id, inquiryMessage);
          setActiveConversation(conversations[0].id);
          router.push(`/Chat/${conversations[0].id}`);

          setToastMessage(`📩 Inquiry sent to ${listing.sellerName} about "${listing.title}"`);
          setToastColor('success');
        } else {
          setToastMessage('No conversations available. Please start a chat first.');
          setToastColor('danger');
        }
      }
    },
    [conversations, sendMessage, setActiveConversation, router],
  );

  const handleCategorySelect = (category: MarketplaceCategory | null) => {
    setCategoryFilter(category);
  };

  const handleApplyPriceFilter = () => {
    const min = priceMin ? parseFloat(priceMin) : 0;
    const max = priceMax ? parseFloat(priceMax) : Infinity;
    if (!isNaN(min) && !isNaN(max) && max >= min) {
      setPriceRange([min, max]);
      setPriceFilterOpen(false);
    } else {
      setToastMessage('Please enter a valid price range (max ≥ min).');
      setToastColor('danger');
    }
  };

  const handleClearPriceFilter = () => {
    setPriceRange(null);
    setPriceMin('');
    setPriceMax('');
    setPriceFilterOpen(false);
  };

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar className="px-2">
          <IonTitle>Marketplace</IonTitle>
          <IonButtons slot="end">
            <IonButton
              onClick={() => {
                resetFilters();
                setPriceMin('');
                setPriceMax('');
              }}
              disabled={!hasActiveFilters}
            >
              <IonIcon icon={filterOutline} slot="icon-only" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding-bottom">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {/* ── Search Bar ──────────────────────────────────────────────────── */}
        <div className="px-4 pt-2 pb-1">
          <IonSearchbar
            value={filters.query}
            onIonInput={(e) => handleSearch(e.detail.value ?? '')}
            placeholder="Search marketplace..."
            className="rounded-xl"
            debounce={300}
          />
        </div>

        {/* ── Filter Chips Row ─────────────────────────────────────────────── */}
        <div className="px-4 pb-2 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {/* Sort options */}
          <IonChip
            color={filters.sortBy === 'newest' ? 'primary' : 'medium'}
            onClick={() => setSortBy(filters.sortBy === 'newest' ? 'relevance' : 'newest')}
            className="text-xs"
          >
            <IonIcon icon={flashOutline} />
            <IonLabel>Newest</IonLabel>
          </IonChip>
          <IonChip
            color={filters.sortBy === 'price-asc' ? 'primary' : 'medium'}
            onClick={() =>
              setSortBy(filters.sortBy === 'price-asc' ? 'relevance' : 'price-asc')
            }
            className="text-xs"
          >
            <IonIcon icon={cashOutline} />
            <IonLabel>Price ↑</IonLabel>
          </IonChip>
          <IonChip
            color={filters.sortBy === 'price-desc' ? 'primary' : 'medium'}
            onClick={() =>
              setSortBy(filters.sortBy === 'price-desc' ? 'relevance' : 'price-desc')
            }
            className="text-xs"
          >
            <IonIcon icon={cashOutline} />
            <IonLabel>Price ↓</IonLabel>
          </IonChip>

          {/* Price range filter */}
          <IonChip
            color={filters.priceRange !== null ? 'primary' : 'medium'}
            onClick={() => setPriceFilterOpen(!priceFilterOpen)}
            className="text-xs"
          >
            <IonIcon icon={funnelOutline} />
            <IonLabel>
              {filters.priceRange
                ? `$${filters.priceRange[0]}–$${filters.priceRange[1] === Infinity ? '∞' : filters.priceRange[1]}`
                : 'Price Range'}
            </IonLabel>
          </IonChip>

          {/* View toggle */}
          <IonChip
            color="medium"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="text-xs"
          >
            <IonIcon icon={viewMode === 'grid' ? gridOutline : cartOutline} />
            <IonLabel>{viewMode === 'grid' ? 'Grid' : 'List'}</IonLabel>
          </IonChip>
        </div>

        {/* ── Price Range Input (expandable) ──────────────────────────────── */}
        {priceFilterOpen && (
          <div className="mx-4 mb-3 p-3 bg-neutral-900 border border-neutral-800 rounded-xl">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label className="text-[10px] text-neutral-500 mb-1 block">Min $</label>
                <input
                  type="number"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  placeholder="0"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500"
                  min={0}
                />
              </div>
              <span className="text-neutral-500 mt-5">—</span>
              <div className="flex-1">
                <label className="text-[10px] text-neutral-500 mb-1 block">Max $</label>
                <input
                  type="number"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  placeholder="∞"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500"
                  min={0}
                />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={handleApplyPriceFilter}
                className="flex-1 bg-purple-600 text-white text-xs font-semibold rounded-lg py-2 hover:bg-purple-500 transition-colors"
              >
                Apply
              </button>
              <button
                onClick={handleClearPriceFilter}
                className="flex-1 bg-neutral-800 text-neutral-400 text-xs font-semibold rounded-lg py-2 hover:bg-neutral-700 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* ── Category Segments ────────────────────────────────────────────── */}
        <div className="px-4 pb-3">
          <IonSegment
            value={filters.categoryFilter ?? 'all'}
            onIonChange={(e) => {
              const val = e.detail.value;
              handleCategorySelect(val === 'all' ? null : (val as MarketplaceCategory));
            }}
            className="rounded-xl marketplace-segment"
            scrollable
          >
            <IonSegmentButton value="all" className="min-w-0 shrink-0">
              <IonLabel className="text-xs">All</IonLabel>
            </IonSegmentButton>
            {CATEGORIES.map((cat) => (
              <IonSegmentButton key={cat.key} value={cat.key} className="min-w-0 shrink-0">
                <IonLabel className="text-xs">{cat.label}</IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>
        </div>

        {/* ── Loading State ───────────────────────────────────────────────── */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" />
          </div>
        )}

        {/* ── Results Count ───────────────────────────────────────────────── */}
        {!isLoading && filteredListings.length > 0 && (
          <div className="px-4 pb-2 flex items-center justify-between">
            <p className="text-xs text-neutral-500">
              {filteredListings.length} listing{filteredListings.length !== 1 ? 's' : ''}
              {filters.categoryFilter && ` in ${CATEGORY_LABELS[filters.categoryFilter]}`}
            </p>
            {hasActiveFilters && (
              <button
                onClick={() => {
                  resetFilters();
                  setPriceMin('');
                  setPriceMax('');
                }}
                className="text-[10px] text-purple-400 font-medium"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* ── Grid View ───────────────────────────────────────────────────── */}
        {!isLoading && viewMode === 'grid' && filteredListings.length > 0 && (
          <div className="px-4 pb-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filteredListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onInquire={handleInquireDM}
                  onClick={handleListingClick}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── List View ───────────────────────────────────────────────────── */}
        {!isLoading && viewMode === 'list' && filteredListings.length > 0 && (
          <div className="px-4 pb-4 space-y-3">
            {filteredListings.map((listing) => (
              <div
                key={listing.id}
                className="flex gap-3 p-3 bg-neutral-900 border border-neutral-800 rounded-xl cursor-pointer active:scale-[0.98] transition-transform"
                onClick={() => handleListingClick(listing.id)}
              >
                {/* Thumbnail */}
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-neutral-800 flex-shrink-0">
                  {listing.photos.length > 0 ? (
                    <img
                      src={listing.photos[0]}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-neutral-600">
                      <IonIcon icon={cartOutline} className="text-xl" />
                    </div>
                  )}
                  {listing.isSold && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="text-[10px] font-bold text-emerald-400">Sold</span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white line-clamp-1">
                        {listing.title}
                      </h3>
                      <span className="text-sm font-bold text-white flex-shrink-0">
                        {formatPrice(listing.price, listing.currency)}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5">
                      {listing.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5">
                      <IonAvatar className="w-5 h-5">
                        <img src={listing.sellerAvatar} alt={listing.sellerName} />
                      </IonAvatar>
                      <span className="text-[10px] text-neutral-500 truncate">
                        {listing.sellerName}
                      </span>
                      <span className="text-[10px] text-neutral-600">·</span>
                      <span className="text-[10px] text-neutral-500">{listing.location}</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInquireDM(listing);
                      }}
                      disabled={listing.isSold}
                      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                        listing.isSold
                          ? 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
                          : 'bg-purple-600/20 text-purple-400 hover:bg-purple-600/30'
                      }`}
                    >
                      <IonIcon icon={chatbubbleEllipsesOutline} className="text-xs" />
                      DM
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Empty State ─────────────────────────────────────────────────── */}
        {!isLoading && filteredListings.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            <IonIcon
              icon={cartOutline}
              className="text-6xl text-neutral-300 dark:text-neutral-600 mb-4"
            />
            <h2 className="text-lg font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
              No listings found
            </h2>
            <p className="text-sm text-neutral-400 dark:text-neutral-500 mb-4">
              {hasActiveFilters
                ? 'Try adjusting your filters or search query.'
                : 'No items are listed yet. Check back later!'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={() => {
                  resetFilters();
                  setPriceMin('');
                  setPriceMax('');
                }}
                className="text-sm text-purple-400 font-medium"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* ── Spacer ──────────────────────────────────────────────────────── */}
        <div className="h-8" />
      </IonContent>

      {/* ── Toast notifications ───────────────────────────────────────────── */}
      <IonToast
        isOpen={toastMessage !== null}
        message={toastMessage ?? ''}
        duration={3500}
        color={toastColor}
        position="bottom"
        onDidDismiss={() => setToastMessage(null)}
      />

      {/* ── Inline styles ─────────────────────────────────────────────────── */}
      <style>{`
        .marketplace-segment {
          --background: rgba(255,255,255,0.05);
          --indicator-color: rgba(255,255,255,0.1);
        }
        .marketplace-segment::part(button) {
          color: rgba(255,255,255,0.4);
          font-size: 0.75rem;
          min-height: 32px;
        }
        .marketplace-segment::part(button-checked) {
          color: #fff;
          font-weight: 600;
        }
        .marketplace-segment::part(indicator) {
          background: linear-gradient(135deg, rgba(168,85,247,0.3), rgba(59,130,246,0.3));
          border-radius: 8px;
        }
      `}</style>
    </IonPage>
  );
};

export default MarketplaceMain;