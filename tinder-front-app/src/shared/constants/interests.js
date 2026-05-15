export const INTEREST_OPTIONS = [
    { id: "sport", label: "Спорт", icon: "🏋️" },
    { id: "books", label: "Книги", icon: "📚" },
    { id: "outdoor", label: "Активный отдых", icon: "🏕️" },
    { id: "programming", label: "Программирование", icon: "💻" },
    { id: "music", label: "Музыка", icon: "🎵" },
    { id: "travel", label: "Путешествия", icon: "✈️" },
    { id: "cinema", label: "Кино", icon: "🎬" },
    { id: "games", label: "Игры", icon: "🎮" },
    { id: "photo", label: "Фотография", icon: "📷" },
    { id: "cooking", label: "Кулинария", icon: "🍳" },
    { id: "art", label: "Искусство", icon: "🎨" },
    { id: "dance", label: "Танцы", icon: "💃" },
];

export function resolveInterest(interestId) {
    return INTEREST_OPTIONS.find((item) => item.id === interestId || item.label === interestId) || {
        id: interestId,
        label: interestId,
        icon: "•",
    };
}
