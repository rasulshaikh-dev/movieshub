export default function ProfileCard({ profile, onSelect }) {
  return (
    <button
      type="button"
      className="mh-profile-card"
      onClick={() => onSelect(profile)}
    >
      <div className="mh-profile-avatar-frame">
        <img
          src={profile.avatar}
          alt={`${profile.name} avatar`}
          className="mh-profile-avatar-img"
        />
      </div>
      <h2 className="mh-profile-name">{profile.name}</h2>
      <p className="mh-profile-genre">{profile.favoriteGenre}</p>
    </button>
  );
}
