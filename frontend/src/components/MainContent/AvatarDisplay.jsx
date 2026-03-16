import React from "react";

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(name) {
  const colors = ["#2563eb", "#16a34a", "#dc2626", "#9333ea", "#f59e0b"];
  const index = name ? name.charCodeAt(0) % colors.length : 0;
  return colors[index];
}

export default function AvatarDisplay({ user, size = 80 }) {
  if (user?.avatar) {
    // ✅ Có ảnh thật (đã upload)
    return (
      <img
        src={user.avatar}
        alt="Avatar"
        className="rounded-full object-cover border"
        style={{ width: size, height: size }}
      />
    );
  }

  // 🧱 Nếu chưa có avatar → hiển thị avatar mặc định
  const initials = getInitials(user?.name);
  const color = getAvatarColor(user?.name);

  return (
    <div
      className="flex items-center justify-center rounded-full text-white font-semibold shadow-md"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        fontSize: size / 2.5,
      }}
    >
      {initials}
    </div>
  );
}
