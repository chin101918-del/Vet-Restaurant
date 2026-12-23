/* VETRES — เครื่องมือร่วมของหน้าหลังบ้าน: ไอคอน ธีม ลิ้นชัก กล่องถาม แจ้งเตือน เสียง สถานะเน็ต */
const VT_ICONS = {"search": "m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z", "plus": "M12 4.5v15m7.5-7.5h-15", "x": "M6 18 18 6M6 6l12 12", "pencil": "m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10", "photo": "m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z", "trash": "m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0", "link": "M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244", "eye": "M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z", "eyeOff": "M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88", "warn": "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z", "info": "m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z", "store": "M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72", "utensils": "M16.75 12a4.75 4.75 0 1 1-9.5 0 4.75 4.75 0 0 1 9.5 0ZM1.75 4.5V8a1.75 1.75 0 0 0 3.5 0V4.5M3.5 9.75v9.75M22.25 7.25c0 1.519-.784 2.75-1.75 2.75s-1.75-1.231-1.75-2.75S19.534 4.5 20.5 4.5s1.75 1.231 1.75 2.75ZM20.5 10v9.5", "backspace": "M12 9.75 14.25 12m0 0 2.25 2.25M14.25 12l2.25-2.25M14.25 12 12 14.25m-2.58 4.92-6.374-6.375a1.125 1.125 0 0 1 0-1.59L9.42 4.83c.21-.211.497-.33.795-.33H19.5a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25h-9.284c-.298 0-.585-.119-.795-.33Z", "user": "M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z", "tag": "M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3ZM6 6h.008v.008H6V6Z", "arrowBack": "M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3", "back": "M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18", "right": "m8.25 4.5 7.5 7.5-7.5 7.5", "down": "m19.5 8.25-7.5 7.5-7.5-7.5", "check": "m4.5 12.75 6 6 9-13.5", "sound": "M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z", "mute": "M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z", "menu": "M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5", "refresh": "M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99", "clock": "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", "undo": "M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3", "brush": "M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42", "pie": "M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6ZM13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z", "sliders": "M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75", "grid": "M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6Zm0 9.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6Zm0 9.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z", "bag": "M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z", "users": "M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z", "bell": "M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0", "print": "M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z", "swap": "M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5", "archive": "m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z", "wifi": "m3 3 8.735 8.735m0 0a.374.374 0 1 1 .53.53m-.53-.53.53.53m0 0L21 21M14.652 9.348a3.75 3.75 0 0 1 0 5.304m2.121-7.425a6.75 6.75 0 0 1 0 9.546m2.121-11.667c3.808 3.807 3.808 9.98 0 13.788m-9.546-4.242a3.733 3.733 0 0 1-1.06-2.122m-1.061 4.243a6.75 6.75 0 0 1-1.625-6.929m-.496 9.05c-3.068-3.067-3.664-7.67-1.79-11.334M12 12h.008v.008H12V12Z", "chat": "M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z", "moon": "M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z", "cal": "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5", "receipt": "M9 14.25l6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0c1.1.128 1.907 1.077 1.907 2.185ZM9.75 9h.008v.008H9.75V9Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm4.125 4.5h.008v.008h-.008V13.5Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z", "left": "M15.75 19.5 8.25 12l7.5-7.5", "dl": "M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3", "trend": "M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941", "hash": "M5.25 8.25h15m-16.5 7.5h15m-1.8-13.5-3.9 19.5m-2.1-19.5-3.9 19.5", "minus": "M5 12h14", "flame": "M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48ZM12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z", "star": "M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z", "spark": "M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z", "pot": "M4.5 10.5h15v6a3.75 3.75 0 0 1-3.75 3.75h-7.5A3.75 3.75 0 0 1 4.5 16.5v-6ZM2.25 10.5h19.5M8.25 7.5c0-1.5 1.5-1.5 1.5-3.25M13.5 7.5c0-1.5 1.5-1.5 1.5-3.25", "key": "M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z", "cloche": "M4.125 16.5a7.875 7.875 0 0 1 15.75 0M2.25 16.5h19.5M6 19.5h12M13.125 7.5a1.125 1.125 0 1 1-2.25 0 1.125 1.125 0 0 1 2.25 0Z"};
const VT_PAW = `<svg viewBox="0 60 460 452" width="100%" height="100%" aria-hidden="true" style="display: block; overflow: visible;"><g transform="translate(209.5 322) rotate(5) scale(1.1) translate(-249.5 -169)"><rect transform="translate(150.75 257.2) rotate(-74.7)" x="-650.75" y="-75.2" width="801.5" height="150.4" rx="9.6" fill="var(--ink)"></rect><rect transform="translate(202.7 280.2) rotate(-58)" x="-650.7" y="-75.2" width="801.4" height="150.4" rx="9.6" fill="var(--ink)"></rect><ellipse transform="translate(235 136)" rx="124" ry="124" fill="var(--ink)"></ellipse><ellipse transform="translate(233.6 69.6)" rx="69.6" ry="69.6" fill="var(--ink)"></ellipse><ellipse transform="translate(284.6 92.6)" rx="69.6" ry="69.6" fill="var(--ink)"></ellipse><ellipse transform="translate(183.7 67.6) rotate(94.2)" rx="26.7" ry="20.6" fill="var(--bg)"></ellipse><ellipse transform="translate(241.4 50.2) rotate(107.17)" rx="27.4" ry="21.2" fill="var(--bg)"></ellipse><ellipse transform="translate(293.4 72.2) rotate(120.13)" rx="27.4" ry="21.2" fill="var(--bg)"></ellipse><ellipse transform="translate(319.7 126.6) rotate(133.1)" rx="26.7" ry="20.6" fill="var(--bg)"></ellipse><ellipse transform="translate(189 136)" rx="32" ry="32" fill="var(--bg)"></ellipse><ellipse transform="translate(236.6 130.6)" rx="41.6" ry="41.6" fill="var(--bg)"></ellipse><ellipse transform="translate(265 170)" rx="32" ry="32" fill="var(--bg)"></ellipse><rect transform="translate(222.2 165) rotate(23.65)" x="-45.2" y="-30" width="90.4" height="60" rx="11.2" fill="var(--bg)"></rect><rect transform="translate(200.4 213.6) rotate(23.65)" x="-48.4" y="-15.6" width="96.8" height="31.2" rx="9.6" fill="var(--bg)"></rect><g style="fill: var(--stamp);"><rect transform="translate(356 -29) rotate(-67.1)" x="-32" y="-12" width="64" height="24" rx="12"></rect></g><g style="fill: var(--stamp);"><rect transform="translate(399.75 7.7) rotate(-29.9)" x="-30.75" y="-12.7" width="61.5" height="25.4" rx="12.7"></rect></g></g></svg>`;
const BOX_FEE = 5; // ค่ากล่องต่อจาน (ต้องตรงกับ box_fee() ในฐานข้อมูล)

const VT = {
    $: id => document.getElementById(id),
    esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    // ไอคอนชุดเดียวทั้งระบบ: เส้น ปลายมน หนาเท่ากันบนจอ (1.7px) ไม่ว่าจะย่อเล็กแค่ไหน — พารามิเตอร์ตัวที่สามเลิกใช้แล้ว
    ic: (n, size = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" stroke-width="${size < 24 ? (1.7 * 24 / size).toFixed(2) : 1.7}" aria-hidden="true"><path d="${VT_ICONS[n]}"/></svg>`,
    baht: (v, dec) => '฿' + (Number(v) || 0).toLocaleString('th-TH', dec ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }),
    hm: d => d ? new Date(d).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : '--:--',
    mins: d => Math.max(0, Math.floor((Date.now() - new Date(d)) / 60000)),
    still: () => matchMedia('(prefers-reduced-motion: reduce)').matches,

    // "เผ็ด: เผ็ดน้อย | ไข่: ไข่ดาว, ไข่ต้ม" → ['เผ็ดน้อย','ไข่ดาว','ไข่ต้ม']
    opts: s => String(s || '').split(/\s*\|+\s*/).filter(Boolean).flatMap(p => { const i = p.indexOf(':'); return (i >= 0 ? p.slice(i + 1) : p).split(',').map(x => x.trim()).filter(Boolean); }),
    chips: s => VT.opts(s).map(o => o.startsWith('แพ้') ? `<span class="chip allergy">${VT.ic('warn', 15)}${VT.esc(o)}</span>` : `<span class="chip">${VT.esc(o)}</span>`).join(''),

    // ดึงให้ครบทุกแถว: ฐานข้อมูลส่งกลับครั้งละไม่เกิน 1,000 แถว — make ต้องคืน query ใหม่ทุกครั้งและเรียงด้วยคอลัมน์ที่ไม่ซ้ำ
    async all(make) {
        const out = [];
        for (let at = 0; ; at += 1000) {
            const { data, error } = await make().range(at, at + 999);
            if (error) return { data: out, error };
            out.push(...data);
            if (data.length < 1000) return { data: out, error: null };
        }
    },

    // วันขายเริ่ม 09:00 เวลาไทย
    dayStart() {
        const bkk = new Date(Date.now() + 7 * 3600e3);
        if (bkk.getUTCHours() < 9) bkk.setUTCDate(bkk.getUTCDate() - 1);
        bkk.setUTCHours(9, 0, 0, 0);
        return new Date(bkk - 7 * 3600e3).toISOString();
    },

    // ── ธีม: อัตโนมัติ = สว่าง 6:00–18:00 ──
    themes: { auto: 'ตามเวลา', light: 'สว่าง', dark: 'มืด' },
    theme() { try { return localStorage.getItem('vetres_theme') || 'auto'; } catch (_) { return 'auto'; } },
    applyTheme() {
        const h = new Date().getHours(), t = VT.theme(), dark = t === 'dark' || (t === 'auto' && (h < 6 || h >= 18)), was = document.documentElement.dataset.theme;
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        if (was && was !== document.documentElement.dataset.theme) window.dispatchEvent(new Event('vt-theme'));
    },
    setTheme(t) { try { localStorage.setItem('vetres_theme', t); } catch (_) {} VT.applyTheme(); document.querySelectorAll('[data-theme-seg] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); },
    themeSeg: () => `<div style="padding: 18px 0"><span class="lbl">ธีม</span><div class="seg" data-theme-seg>${Object.entries(VT.themes).map(([k, v]) => `<button type="button" data-t="${k}" aria-pressed="${VT.theme() === k}" onclick="VT.setTheme('${k}')">${v}</button>`).join('')}</div></div>`,

    // ── ลิ้นชักขวา ── VT.drawer({ title, sub, body, foot, back, wide, onClose })
    _drawer: null,
    drawer(o) {
        if (!VT._drawer) {
            const s = document.createElement('div'), d = document.createElement('aside');
            s.className = 'scrim'; s.onclick = () => VT.closeDrawer();
            d.className = 'drawer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
            document.body.append(s, d);
            VT._drawer = { s, d, from: document.activeElement };
        }
        const { d } = VT._drawer;
        VT._drawer.id = o.id; VT._drawer.onClose = o.onClose;
        d.classList.toggle('wide', !!o.wide);
        d.setAttribute('aria-label', o.title);
        d.innerHTML = `<div class="dhead" ${o.back ? 'style="padding-left:10px;align-items:center"' : ''}>${o.back ? `<button type="button" class="ib" aria-label="ย้อนกลับ" onclick="${o.back}">${VT.ic('back')}</button>` : ''}<div class="grow">${o.sub ? `<small>${o.sub}</small>` : ''}<h2>${VT.esc(o.title)}</h2></div>${o.tools || ''}<button type="button" class="ib t-dim" aria-label="ปิด" onclick="VT.closeDrawer()">${VT.ic('x', 18)}</button></div><div class="dbody scroll">${o.body || ''}</div>${o.foot ? `<div class="dfoot">${o.foot}</div>` : ''}`;
        return d;
    },
    drawerId: () => VT._drawer && VT._drawer.id,
    drawerBody(html) { if (VT._drawer) VT._drawer.d.querySelector('.dbody').innerHTML = html; },
    closeDrawer() { const x = VT._drawer; if (!x) return; VT._drawer = null; x.s.remove(); x.d.remove(); if (x.from && x.from.focus) x.from.focus(); if (x.onClose) x.onClose(); },

    // ── กล่องกระดาษกลางจอ ── คืนฟังก์ชันปิด
    dialog({ title, sub, body = '', acts = '', onClose, width }) {
        VT.closeDialog();
        const s = document.createElement('div'), w = document.createElement('div');
        s.className = 'scrim'; s.style.zIndex = 120;
        w.className = 'dlgwrap';
        w.innerHTML = `<div class="dlg hang" role="alertdialog" aria-modal="true" aria-label="${VT.esc(title)}" ${width ? `style="width:min(${width}px,100%)"` : ''}><div class="paper"><div class="between" style="align-items:flex-start"><div>${sub ? `<small>${sub}</small>` : ''}<h2>${VT.esc(title)}</h2></div><button type="button" class="ib t-dim" style="margin:-8px -10px 0 0" aria-label="ปิด" onclick="VT.closeDialog()">${VT.ic('x', 18)}</button></div>${body}${acts ? `<div class="acts">${acts}</div>` : ''}</div></div>`;
        w.onclick = e => { if (e.target === w) VT.closeDialog(); };
        document.body.append(s, w);
        VT._dialog = { s, w, onClose, from: document.activeElement };
        return w;
    },
    closeDialog() { const x = VT._dialog; if (!x) return; VT._dialog = null; x.s.remove(); x.w.remove(); if (x.onClose) x.onClose(); },
    // ถามก่อนทำ: คืน true เมื่อกดยืนยัน
    ask({ title, sub, text = '', yes = 'ยืนยัน', no = 'ไม่', kind = 'prim' }) {
        return new Promise(res => {
            let ok = false;
            const w = VT.dialog({ title, sub, body: text ? `<p style="margin-top:12px">${text}</p>` : '', acts: `<button type="button" class="btn bare" data-no>${no}</button><button type="button" class="btn ${kind}" data-yes>${yes}</button>`, onClose: () => res(ok) });
            w.querySelector('[data-no]').onclick = () => VT.closeDialog();
            w.querySelector('[data-yes]').onclick = () => { ok = true; VT.closeDialog(); };
            w.querySelector('[data-yes]').focus();
        });
    },

    // ── แจ้งเตือนล่างจอ (มีเลิกทำได้) ──
    toast(html, { undo, bad, ms } = {}) {
        VT.clearToast();
        const t = document.createElement('div');
        t.id = 'vtToast'; t.setAttribute('role', bad ? 'alert' : 'status');
        if (bad) t.className = 'bad';
        if (document.body.dataset.nav) t.classList.add('up');
        t.innerHTML = `<span class="grow" style="padding-right:8px">${html}</span>${undo ? '<button type="button">เลิกทำ</button><i></i>' : ''}`;
        if (undo) t.querySelector('button').onclick = () => { VT.clearToast(); undo(); };
        document.body.append(t);
        VT._toastT = setTimeout(VT.clearToast, ms || (undo ? 5000 : bad ? 5000 : 2600));
    },
    clearToast() { clearTimeout(VT._toastT); const t = document.getElementById('vtToast'); if (t) t.remove(); },
    fail(what, err) { console.error(what, err); VT.toast(`${VT.esc(what)}${err && err.message ? ` <span class="sm" style="opacity:.85">${VT.esc(err.message)}</span>` : ''}`, { bad: true }); },

    // ── เมนูลอยข้างปุ่ม ──
    pop(anchor, html, { width = 280, label = '' } = {}) {
        VT.closePop();
        const b = document.createElement('div'), p = document.createElement('div');
        b.className = 'popback'; b.onpointerdown = e => { e.preventDefault(); VT.closePop(); };
        p.className = 'pop'; p.style.width = width + 'px'; p.setAttribute('role', 'menu'); p.setAttribute('aria-label', label);
        p.innerHTML = html;
        document.body.append(b, p);
        const r = anchor.getBoundingClientRect(), h = p.offsetHeight;
        p.style.left = Math.max(8, Math.min(r.left, innerWidth - width - 8)) + 'px';
        p.style.top = (r.bottom + 6 + h < innerHeight - 8 ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
        VT._pop = { b, p };
        return p;
    },
    closePop() { const x = VT._pop; if (!x) return; VT._pop = null; x.b.remove(); x.p.remove(); },

    // ── เสียง: เบราว์เซอร์ให้เล่นได้หลังแตะจอครั้งแรก ──
    sound: {
        on: true, ctx: null,
        ready() { return !!(this.ctx && this.ctx.state === 'running'); },
        unlock() { try { const s = VT.sound; if (!s.ctx) s.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (s.ctx.state !== 'running') s.ctx.resume().then(() => VT.sound.paint()); s.paint(); } catch (_) {} },
        play(kind = 'new') {
            if (!this.on || !this.ready()) return;
            const notes = { new: [[880, 0], [1175, .14]], takehome: [[659, 0], [880, .1], [659, .2]], staff: [[587, 0], [587, .16]], low: [[523, 0], [440, .16]], ready: [[659, 0], [784, .12], [988, .24]] }[kind] || [[880, 0]];
            notes.forEach(([f, at]) => {
                const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime + at;
                o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .32);
                o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + .35);
            });
        },
        toggle() { this.on = !this.on; try { localStorage.setItem('vetres_sound', this.on ? '1' : '0'); } catch (_) {} if (this.on) { this.unlock(); setTimeout(() => this.play(), 60); } this.paint(); },
        paint() { const b = document.getElementById('btnAudio'); if (!b) return; const s = VT.sound; b.innerHTML = VT.ic(s.on ? 'sound' : 'mute', 20); b.style.color = !s.on ? 'var(--err)' : s.ready() ? '' : 'var(--warn)'; b.title = !s.on ? 'ปิดเสียงอยู่' : s.ready() ? 'เสียงเปิดอยู่' : 'แตะจอหนึ่งครั้งเพื่อเปิดเสียง'; b.setAttribute('aria-label', b.title); }
    },

    // ── เน็ตหลุด: ดูทั้ง navigator และช่อง Realtime แล้วดึงข้อมูลใหม่เมื่อกลับมา ──
    net: {
        chans: {}, off: false, hidden: false, onBack: null, sb: null, t: {},
        status(name) { return st => { if (st === 'CLOSED') return; VT.net.chans[name] = st; VT.net.paint(); if ((st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') && navigator.onLine && !VT.net.t[name]) VT.net.t[name] = setTimeout(() => { VT.net.t[name] = 0; try { VT.net.sb.realtime.connect(); } catch (_) {} }, 4000); }; },
        paint() {
            const n = VT.net, off = !navigator.onLine || Object.values(n.chans).some(s => s === 'CHANNEL_ERROR' || s === 'TIMED_OUT');
            let el = document.getElementById('vtOffline');
            if (off && !n.hidden && !el) { el = document.createElement('div'); el.id = 'vtOffline'; el.setAttribute('role', 'alert'); el.innerHTML = `<span class="t-err">${VT.ic('wifi', 22)}</span><span class="grow"><b style="display:block;font-weight:600">อินเทอร์เน็ตหลุด</b><span class="sm t-dim">ออเดอร์ใหม่จะยังไม่เข้าจนกว่าจะกลับมาออนไลน์</span></span><button type="button" class="ib t-dim" aria-label="ปิด">${VT.ic('x', 18)}</button>`; el.querySelector('button').onclick = () => { n.hidden = true; el.remove(); }; document.body.append(el); }
            if (!off && el) el.remove();
            document.querySelectorAll('[data-offline]').forEach(x => x.hidden = !off);
            if (n.off && !off) { n.hidden = false; if (n.onBack) n.onBack(); }
            n.off = off;
        },
        start(sb, onBack) {
            this.sb = sb; this.onBack = onBack;
            addEventListener('offline', () => { this.hidden = false; this.paint(); });
            addEventListener('online', () => { this.chans = {}; this.paint(); });
            document.addEventListener('visibilitychange', () => { if (!document.hidden) { this.paint(); if (onBack) onBack(); } });
            this.paint();
        }
    },

    // ── แท่นเหล็กเสียบบิล ── const r = VT.rack(n => `ทำไปแล้ว <b>${n}</b> บิล`)
    // r.fly(el, id, cls) ใบจริงย่อตัวลอยไปเสียบ · r.back(id) ดึงใบกลับ · r.sync(ids) ตั้งยอดจากฐานข้อมูล
    racks: [],
    rack(label) {
        const FLY = 950, HOLD = 1500, OUT = 340; // เวลาบิลลอยไปเสียบ / แท่นค้างหลังใบสุดท้าย / ระยะเลื่อนลงให้พ้นจอ
        const ROD = '<path d="M130 40 L132.6 56 V298 H127.4 V56 Z"/>', svg = (x, st = '') => `<svg class="rk-rod" viewBox="0 0 260 320" width="260" height="320" ${st}>${x}</svg>`;
        const done = new Set(), air = new Set(); // บิลที่ปิดแล้ววันนี้ (นับตามใบ) / ใบที่ยังลอยอยู่ ยังไม่นับ
        let el = null, timer = 0, move = null, n = 0;
        const papers = () => [...el.querySelectorAll('.rk-one')], down = () => `translateY(${OUT + (parseFloat(getComputedStyle(el).bottom) || 0)}px)`;
        const paint = () => { if (el) el.querySelector('.rk-cnt').innerHTML = label([...done].filter(x => !air.has(x)).length); };
        const slide = show => {
            if (move) move.onfinish = null;
            const now = getComputedStyle(el).transform, at = el.hidden ? down() : now === 'none' ? 'none' : now;
            el.hidden = false;
            if (move) move.cancel();
            move = el.animate([{ transform: at }, { transform: show ? 'none' : down() }], { duration: show ? 220 : 320, easing: show ? 'ease-out' : 'cubic-bezier(.5,0,.9,.5)', fill: 'both' });
            if (!show) move.onfinish = () => { el.hidden = true; };
        };
        const me = {
            done, paint,
            hide() { if (el && !el.hidden) { clearTimeout(timer); if (move) { move.onfinish = null; move.cancel(); move = null; } el.hidden = true; } },
            sync(ids) { done.clear(); ids.forEach(x => done.add(x)); air.forEach(x => done.add(x)); paint(); },
            back(id) { if (!done.delete(id)) return; air.delete(id); if (el) { papers().filter(x => x.dataset.bill === id).forEach(x => x.remove()); paint(); } },
            fly(src, id, cls = '') {
                done.add(id);
                if (!src || VT.still()) return paint();
                VT.racks.forEach(r => { if (r !== me) r.hide(); }); // แท่นเดียวต่อจอ
                if (!el) {
                    el = document.createElement('div'); el.className = 'rack'; el.hidden = true; el.inert = true; el.setAttribute('aria-hidden', 'true');
                    el.innerHTML = svg(ROD + '<rect x="116" y="290" width="28" height="14" rx="3"/><rect x="55" y="302" width="150" height="18" rx="5"/>') + '<div class="rk-cnt"></div>';
                    document.body.append(el);
                }
                clearTimeout(timer);
                air.add(id);
                if (el.hidden) { paint(); el.querySelector('.rk-cnt').style.opacity = 0; }
                slide(true);
                const b = src.getBoundingClientRect(), copy = src.cloneNode(true), css = getComputedStyle(el), cx = innerWidth - parseFloat(css.right) - 130, cy = innerHeight - parseFloat(css.bottom) - 170;
                copy.removeAttribute('data-tk'); copy.removeAttribute('style'); copy.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
                // รูเสียบอยู่กลางใบ แต่ถ้าใบยาวให้อยู่ค่อนบน ปลายเหล็กจะได้โผล่เสมอ
                const k = Math.min(190 / b.width, 215 / b.height), hole = Math.min(b.height / 2, 75 / k), rot = [4, -5, 6, -8][n % 4];
                const one = document.createElement('div'); one.className = 'rk-one'; one.dataset.bill = id; one.style.zIndex = ++n;
                one.innerHTML = `<div class="rk-bill" style="left:${130 - b.width / 2}px;top:${150 - hole}px;width:${b.width}px;transform-origin:50% ${hole}px"><div class="${cls}">${copy.outerHTML}</div></div>${svg(ROD, 'style="clip-path:inset(0 0 170px 0)"')}`;
                el.append(one);
                const on = (x, y, a = rot, z = k) => `translate(${x}px,${y}px) rotate(${a}deg) scale(${z})`;
                const fly = one.firstChild.animate([
                    { transform: on(b.left + b.width / 2 - cx, b.top + hole - cy, 0, 1), easing: 'cubic-bezier(.4,0,.2,1)' },
                    { offset: .6, transform: on(0, -122), easing: 'cubic-bezier(.5,0,.8,.6)' }, { offset: .8, transform: on(0, 0) }, { offset: .9, transform: on(0, -5) }, { transform: on(0, 0) }], { duration: FLY, fill: 'both' });
                one.lastChild.animate([{ clipPath: 'inset(0 0 292px 0)' }, { offset: .6, clipPath: 'inset(0 0 292px 0)', easing: 'cubic-bezier(.5,0,.8,.6)' }, { offset: .8, clipPath: 'inset(0 0 170px 0)' }, { clipPath: 'inset(0 0 170px 0)' }], { duration: FLY, fill: 'both' });
                setTimeout(() => { // จังหวะเสียบ: ใบเก่าถูกกดลง ตัวเลขเปลี่ยน
                    const below = papers().filter(x => +x.style.zIndex < +one.style.zIndex);
                    below.forEach((x, i) => { x.style.translate = `0 ${12 * Math.min(3, below.length - i)}px`; });
                    air.delete(id); paint(); el.querySelector('.rk-cnt').style.opacity = 1;
                }, FLY * .8);
                fly.finished.then(() => papers().slice(0, -4).forEach(x => x.remove())).catch(() => {});
                timer = setTimeout(() => slide(false), FLY + HOLD);
            }
        };
        VT.racks.push(me);
        return me;
    },

    // ── ลิงก์ + QR ──
    links: {
        discord: { title: 'Discord', icon: 'chat', url: 'https://discord.gg/UzdybfaSc' },
        food: { title: 'สั่งอาหารพนักงาน', icon: 'users', url: 'https://vetrestaurant.vercel.app/customer.html?role=staff123' },
        server: { title: 'บริกรรับออเดอร์', icon: 'grid', url: 'https://vetrestaurant.vercel.app/customer.html?role=server123' },
        takehome: { title: 'สั่งกลับบ้าน', icon: 'bag', url: 'https://vetrestaurant.vercel.app/customer.html?role=takehome123' }
    },
    linkQr(key) {
        const l = VT.links[key];
        const w = VT.dialog({ title: l.title, width: 360, body: '<div data-qr style="margin:16px auto 0;width:240px;height:240px;padding:12px;border-radius:12px;background:#fff"></div>', acts: `<a class="btn" href="${l.url}" target="_blank" rel="noopener">เปิดลิงก์</a><button type="button" class="btn prim" data-copy>คัดลอกลิงก์</button>` });
        const box = w.querySelector('[data-qr]');
        try { new QRCode(box, { text: l.url, width: 432, height: 432, colorDark: '#000', colorLight: '#fff', correctLevel: QRCode.CorrectLevel.M }); box.querySelectorAll('img,canvas').forEach(x => { x.style.width = x.style.height = '100%'; }); } catch (_) { box.innerHTML = '<p style="color:#333;padding:60px 10px;text-align:center">โหลด QR ไม่ได้ ใช้ปุ่มคัดลอกลิงก์แทน</p>'; }
        w.querySelector('[data-copy]').onclick = async e => {
            const b = e.currentTarget;
            try { await navigator.clipboard.writeText(l.url); } catch (_) { const ta = document.createElement('textarea'); ta.value = l.url; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
            b.textContent = 'คัดลอกแล้ว';
        };
    },

    paw: (title, sub) => `<div class="empty"><div aria-hidden="true" style="width:220px;height:170px;overflow:hidden;display:flex;justify-content:center;border-bottom:2px solid var(--line)"><div class="wave" style="width:150px;height:148px;margin-top:26px">${VT_PAW}</div></div><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div></div>`,
    loading: '<div class="empty t-dim" style="padding:60px 0"><span class="spin">' + `<svg class="ic" viewBox="0 0 24 24" width="28" height="28" stroke-width="1.6"><path d="${VT_ICONS.refresh}"/></svg>` + '</span></div>',

    // ── บัตรผ่านของเครื่องนี้ (ได้ตอนใส่ PIN) สิทธิ์จริงตรวจที่ฐานข้อมูล ──
    pass() { try { return JSON.parse(sessionStorage.getItem('vetres_session')) || {}; } catch (_) { return {}; } },
    db() { return supabase.createClient('https://xjosswxrtcanhvpdbrap.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhqb3Nzd3hydGNhbmh2cGRicmFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5MjkyODcsImV4cCI6MjA5MjUwNTI4N30.DrtoBXmdL1EN17sVYZIYNVVOOp7UHfeAz1sDImZmYFM', { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'vetres' }, global: { headers: { 'x-vetres-token': VT.pass().token || '' } } }); },
    out() { try { sessionStorage.removeItem('vetres_session'); } catch (_) {} location.replace('index.html'); },
    // ฟังสัญญาณสดของร้าน + ต่ออายุบัตรทุกนาที — on(ตาราง, เหตุการณ์, แถว[]), poll = โหลดซ้ำเป็นระยะ กันสัญญาณตกหล่น
    live(sb, on, poll) {
        let topic = null, ch = null, retry = 0;
        const me = async () => {
            const { data, error } = await sb.rpc('staff_me');
            if (error) { clearTimeout(retry); retry = setTimeout(me, 5000); return; }
            if (!data) return VT.out(); // บัตรหมดอายุ หรือถูกให้ออกจากระบบ
            ['server', 'staff', 'takehome'].forEach(k => { const l = VT.links[k === 'staff' ? 'food' : k]; l.url = l.url.replace(/&k=.*$/, '') + '&k=' + data.links[k]; });
            if (data.topic === topic) return;
            topic = data.topic; if (ch) sb.removeChannel(ch);
            ch = sb.channel(topic).on('broadcast', { event: 'c' }, m => { const p = m.payload || {}; if (p.rows) on(p.table, p.op, p.rows); }).subscribe(VT.net.status('live'));
        };
        me(); setInterval(me, 60000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) me(); });
        if (poll) setInterval(() => { if (!document.hidden && !VT.net.off) poll(); }, 45000);
    },

    // ให้เข้าเฉพาะคนที่ใส่รหัสแล้ว
    guard(roles) {
        const s = VT.pass();
        if (!s.token || !roles.includes(s.role)) { location.replace('index.html'); return false; }
        return true;
    }
};
try { VT.sound.on = localStorage.getItem('vetres_sound') !== '0'; } catch (_) {}
VT.applyTheme();
setInterval(VT.applyTheme, 60000);
document.addEventListener('pointerdown', () => { if (VT.sound.on && !VT.sound.ready()) VT.sound.unlock(); }, true);
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (VT._pop) VT.closePop(); else if (VT._dialog) VT.closeDialog(); else VT.closeDrawer(); });
