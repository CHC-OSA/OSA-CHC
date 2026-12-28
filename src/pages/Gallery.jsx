import PageHero from "../components/layout/PageHero";
import { GalleryAlbumCard } from "../components/gallery/GalleryAlbumCard";
import { GALLERY_PHOTOS } from "../data/gallery";

export default function Gallery() {
  return (
    <>
      <PageHero title="படத்தொகுப்பு" />
      <div className="container page-body">
        <div className="grid-3">
          {GALLERY_PHOTOS.map((album) => (
            <GalleryAlbumCard key={album.id} album={album} />
          ))}
        </div>
      </div>
    </>
  );
}
