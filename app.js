document.addEventListener('DOMContentLoaded', () => {
    const DB_NAME = '11A10GalleryDB';
    const STORE_NAME = 'images';
    let db;
    let currentUser = null;

    // Elements
    const imgUpload = document.getElementById('imgUpload');
    const imgCaption = document.getElementById('imgCaption');
    const imgHashtag = document.getElementById('imgHashtag');
    const filterHashtag = document.getElementById('filterHashtag');
    const searchInput = document.getElementById('searchInput');
    const imgPreview = document.getElementById('imgPreview');
    const uploadForm = document.getElementById('uploadForm');
    const sortSelect = document.getElementById('sortSelect');
    const galleryGrid = document.getElementById('galleryGrid');
    const emptyState = document.getElementById('emptyState');
    
    // New Elements
    const imgIsPrivate = document.getElementById('imgIsPrivate');
    const uploadAlbumSelect = document.getElementById('uploadAlbumSelect');
    const albumListContainer = document.getElementById('albumListContainer');
    const createAlbumBtn = document.getElementById('createAlbumBtn');
    const viewAllAlbumsBtn = document.getElementById('viewAllAlbumsBtn');
    const albumModal = document.getElementById('albumModal');
    const newAlbumName = document.getElementById('newAlbumName');
    const confirmCreateAlbumBtn = document.getElementById('confirmCreateAlbumBtn');
    const trashViewBtn = document.getElementById('trashViewBtn');
    const trashCountBadge = document.getElementById('trashCountBadge');
    
    const statTotalPhotos = document.getElementById('statTotalPhotos');
    const statTotalSpace = document.getElementById('statTotalSpace');
    const statTotalTrash = document.getElementById('statTotalTrash');

    const downloadCurrentAlbumBtn = document.getElementById('downloadCurrentAlbumBtn');
    const lightboxShareBtn = document.getElementById('lightboxShareBtn');
    const lightboxDownloadBtn = document.getElementById('lightboxDownloadBtn');
    const shareModal = document.getElementById('shareModal');
    const shareLinkInput = document.getElementById('shareLinkInput');
    const copyShareLinkBtn = document.getElementById('copyShareLinkBtn');
    const shareMsg = document.getElementById('shareMsg');

    let viewMode = 'gallery'; // 'gallery', 'trash'
    let currentAlbumId = 'all'; // 'all' or album id
    
    // Nâng cấp Upload Elements
    const dropzone = document.getElementById('dropzone');
    const previewContainer = document.getElementById('previewContainer');
    const uploadProgressContainer = document.getElementById('uploadProgressContainer');
    const uploadProgressBar = document.getElementById('uploadProgressBar');
    const uploadStatusText = document.getElementById('uploadStatusText');
    const submitUploadBtn = document.getElementById('submitUploadBtn');
    let filesToUpload = [];
    
    // Auth & Header Elements
    const authBtn = document.getElementById('authBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const addImgBtn = document.getElementById('addImgBtn');
    const userGreeting = document.getElementById('userGreeting');
    const usernameDisplay = document.getElementById('usernameDisplay');
    
    // Modals
    const uploadModal = document.getElementById('uploadModal');
    const authModal = document.getElementById('authModal');
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxCaptionContent = document.getElementById('lightboxCaptionContent');
    const lightboxHashtag = document.getElementById('lightboxHashtag');
    
    // Auth Form Elements
    const authForm = document.getElementById('authForm');
    const authSubmitBtn = document.getElementById('authSubmitBtn');
    const authMessage = document.getElementById('authMessage');
    const tabBtns = document.querySelectorAll('.tab-btn');
    let currentAuthMode = 'login'; // 'login' or 'register'

    // Zoom & Pan globals
    let currentZoom = 1;
    let isDragging = false;
    let startX, startY;
    let translateX = 0, translateY = 0;

    // Slideshow globals
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxPlayBtn = document.getElementById('lightboxPlayBtn');
    let currentImagesList = [];
    let currentImageIndex = 0;
    let slideshowInterval = null;
    let isSlideshowPlaying = false;

    // Editor Globals
    const editorModal = document.getElementById('editorModal');
    const lightboxEditBtn = document.getElementById('lightboxEditBtn');
    const editorImg = document.getElementById('editorImg');
    const btnRotateLeft = document.getElementById('btnRotateLeft');
    const btnRotateRight = document.getElementById('btnRotateRight');
    const btnFilterGrayscale = document.getElementById('btnFilterGrayscale');
    const btnFilterSepia = document.getElementById('btnFilterSepia');
    const btnFilterReset = document.getElementById('btnFilterReset');
    const btnSaveEdit = document.getElementById('btnSaveEdit');
    let cropper = null;
    let currentFilterCSS = 'none';

    // Profile Globals
    const profileModal = document.getElementById('profileModal');
    const profileBtn = document.getElementById('profileBtn');
    const profileAvatarDisplay = document.getElementById('profileAvatarDisplay');
    const profileDisplayName = document.getElementById('profileDisplayName');
    const profileBioDisplay = document.getElementById('profileBioDisplay');
    const profileJoinedDate = document.getElementById('profileJoinedDate');
    const avatarUploadInput = document.getElementById('avatarUploadInput');
    const pfNickname = document.getElementById('pfNickname');
    const pfBio = document.getElementById('pfBio');
    const pfDob = document.getElementById('pfDob');
    const pfLocation = document.getElementById('pfLocation');
    const pfHobbies = document.getElementById('pfHobbies');
    const pfWebsite = document.getElementById('pfWebsite');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const secUsername = document.getElementById('secUsername');
    const secPassword = document.getElementById('secPassword');
    const secJoined = document.getElementById('secJoined');
    const togglePasswordBtn = document.getElementById('togglePasswordBtn');
    const oldPasswordInput = document.getElementById('oldPasswordInput');
    const newPasswordInput = document.getElementById('newPasswordInput');
    const confirmPasswordInput = document.getElementById('confirmPasswordInput');
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    const changePasswordMsg = document.getElementById('changePasswordMsg');
    const recentActivityList = document.getElementById('recentActivityList');

    function getProfileKey(u) { return 'profile_' + u; }
    function getActivityKey(u) { return 'activity_' + u; }

    function logActivity(user, icon, title) {
        if (!user) return;
        const key = getActivityKey(user);
        let acts = JSON.parse(localStorage.getItem(key) || '[]');
        acts.unshift({ icon, title, time: new Date().toISOString() });
        if (acts.length > 20) acts = acts.slice(0, 20);
        localStorage.setItem(key, JSON.stringify(acts));
    }

    // ==========================================
    // UI ACTIONS & MODALS
    // ==========================================

    // Open Modals
    authBtn.addEventListener('click', () => authModal.classList.add('show'));
    profileBtn.addEventListener('click', () => openProfileModal());
    addImgBtn.addEventListener('click', () => uploadModal.classList.add('show'));

    // Close Modals
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.getAttribute('data-modal');
            document.getElementById(modalId).classList.remove('show');
            if (modalId === 'uploadModal') resetUploadForm();
            if (modalId === 'authModal') authForm.reset();
            if (modalId === 'editorModal') closeEditor();
        });
    });

    // Close by clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('show');
            if (e.target.id === 'uploadModal') resetUploadForm();
            if (e.target.id === 'authModal') authForm.reset();
            if (e.target.id === 'editorModal') closeEditor();
        }
    });

    // Zoom & Pan Logic for Lightbox
    function updateLightboxTransform() {
        lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentZoom})`;
    }

    lightboxModal.addEventListener('wheel', (e) => {
        e.preventDefault(); // Mute scroll event
        const zoomDelta = e.deltaY * -0.002;
        currentZoom = Math.min(Math.max(0.3, currentZoom + zoomDelta), 8); // Cho thu phóng từ 0.3x đến 8x
        updateLightboxTransform();
    }, { passive: false });

    lightboxImg.addEventListener('mousedown', (e) => {
        e.preventDefault();
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        lightboxImg.style.cursor = 'grabbing';
        lightboxImg.style.transition = 'none'; // Xóa mượt transition để kéo bằng tay độ trễ bằng 0
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        updateLightboxTransform();
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
        lightboxImg.style.cursor = 'grab';
        lightboxImg.style.transition = 'transform 0.5s cubic-bezier(0.68, -0.4, 0.265, 1.4)';
    });

    // Slideshow Logic
    function showLightboxImage(index) {
        if (index < 0) index = currentImagesList.length - 1;
        if (index >= currentImagesList.length) index = 0;
        currentImageIndex = index;
        const img = currentImagesList[currentImageIndex];

        const d = new Date(img.dateAdded);
        const renderDate = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getFullYear()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;

        lightboxImg.src = img.dataUrl;
        lightboxHashtag.textContent = img.hashtag || '#Random';
        lightboxCaptionContent.textContent = img.caption ? `"${img.caption}"` : '';
        lightboxCaption.textContent = `Thêm vào lúc ${renderDate} bởi ${img.uploader || '11A10'}`;
        
        currentZoom = 1;
        translateX = 0;
        translateY = 0;
        lightboxImg.style.transition = 'opacity 0.3s ease, transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        updateLightboxTransform();

        // Load social data for this image
        renderReactions(img.id);
        renderComments(img.id);
        updateCommentUI();
    }

    lightboxPrev.addEventListener('click', () => showLightboxImage(currentImageIndex - 1));
    lightboxNext.addEventListener('click', () => showLightboxImage(currentImageIndex + 1));

    function toggleSlideshow() {
        if (isSlideshowPlaying) {
            clearInterval(slideshowInterval);
            lightboxPlayBtn.innerHTML = '▶ Slideshow';
            lightboxPlayBtn.style.background = 'rgba(255,30,30,0.2)';
            isSlideshowPlaying = false;
        } else {
            showLightboxImage(currentImageIndex + 1); // Start next immediately
            slideshowInterval = setInterval(() => {
                showLightboxImage(currentImageIndex + 1);
            }, 3000); // 3 seconds per image
            lightboxPlayBtn.innerHTML = '⏸ Tạm dừng';
            lightboxPlayBtn.style.background = 'var(--accent-neon)';
            isSlideshowPlaying = true;
        }
    }
    
    lightboxPlayBtn.addEventListener('click', toggleSlideshow);

    // Dừng slideshow khi đóng modal
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (isSlideshowPlaying) toggleSlideshow();
        });
    });
    window.addEventListener('click', (e) => {
        if (e.target.id === 'lightboxModal' && isSlideshowPlaying) toggleSlideshow();
    });

    // ==========================================
    // COMMENTS & REACTIONS LOGIC
    // ==========================================

    const EMOJIS = ['❤️', '🔥', '😂', '😮', '👏', '😢'];

    // --- Storage helpers ---
    function getReactionKey(imgId) { return `reactions_${imgId}`; }
    function getCommentKey(imgId)  { return `comments_${imgId}`; }

    function getReactions(imgId) {
        return JSON.parse(localStorage.getItem(getReactionKey(imgId)) || '{}');
    }
    function getComments(imgId) {
        return JSON.parse(localStorage.getItem(getCommentKey(imgId)) || '[]');
    }

    // --- Render Reactions ---
    function renderReactions(imgId) {
        const data = getReactions(imgId); // { "❤️": ["user1","user2"], ... }
        EMOJIS.forEach(emoji => {
            const btn = document.querySelector(`.react-btn[data-emoji="${emoji}"]`);
            const countEl = document.getElementById(`react-count-${emoji}`);
            if (!btn || !countEl) return;
            const users = data[emoji] || [];
            countEl.textContent = users.length;
            btn.classList.toggle('reacted', currentUser ? users.includes(currentUser) : false);
        });
    }

    function toggleReaction(imgId, emoji) {
        if (!currentUser) return;
        const data = getReactions(imgId);
        if (!data[emoji]) data[emoji] = [];
        const idx = data[emoji].indexOf(currentUser);
        if (idx === -1) {
            data[emoji].push(currentUser);
            logActivity(currentUser, emoji, `Đã thả ${emoji} cho một bức ảnh`);
        } else {
            data[emoji].splice(idx, 1);
        }
        localStorage.setItem(getReactionKey(imgId), JSON.stringify(data));
        renderReactions(imgId);

        // Animate button
        const btn = document.querySelector(`.react-btn[data-emoji="${emoji}"]`);
        if (btn) {
            btn.style.transform = 'scale(1.4)';
            setTimeout(() => { btn.style.transform = ''; }, 250);
        }
    }

    // Bind react buttons (delegated to reaction bar)
    document.getElementById('reactionBar').addEventListener('click', (e) => {
        const btn = e.target.closest('.react-btn');
        if (!btn) return;
        const emoji = btn.dataset.emoji;
        if (!currentUser) {
            authModal.classList.add('show');
            return;
        }
        const imgId = currentImagesList[currentImageIndex]?.id;
        if (imgId !== undefined) toggleReaction(imgId, emoji);
    });

    // --- Render Comments ---
    const commentList   = document.getElementById('commentList');
    const commentInput  = document.getElementById('commentInput');
    const commentCount  = document.getElementById('commentCount');
    const submitCommentBtn = document.getElementById('submitCommentBtn');
    const commentInputArea = document.getElementById('commentInputArea');
    const commentLoginMsg  = document.getElementById('commentLoginMsg');
    const commentLoginLink = document.getElementById('commentLoginLink');

    commentLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        lightboxModal.classList.remove('show');
        authModal.classList.add('show');
    });

    function updateCommentUI() {
        if (currentUser) {
            commentInputArea.style.display = 'flex';
            commentLoginMsg.style.display = 'none';
        } else {
            commentInputArea.style.display = 'none';
            commentLoginMsg.style.display = 'block';
        }
    }

    function renderComments(imgId) {
        const comments = getComments(imgId);
        commentCount.textContent = comments.length;
        commentList.innerHTML = '';

        if (comments.length === 0) {
            commentList.innerHTML = '<p class="no-comments-msg">Chưa có bình luận nào. Hãy là người đầu tiên!</p>';
            return;
        }

        comments.forEach((cmt) => {
            const d = new Date(cmt.time);
            const timeStr = d.toLocaleString('vi-VN');
            const isOwner = currentUser === cmt.author;
            const initial = (cmt.nickname || cmt.author || '?')[0].toUpperCase();

            // Get avatar if saved
            const profile = JSON.parse(localStorage.getItem(getProfileKey(cmt.author)) || '{}');
            const avatarHtml = profile.avatar
                ? `<img src="${profile.avatar}" alt="avatar">`
                : initial;
            const displayName = profile.nickname || cmt.author;

            const item = document.createElement('div');
            item.className = 'comment-item';
            item.dataset.cmtId = cmt.id;
            item.innerHTML = `
                <div class="comment-avatar">${avatarHtml}</div>
                <div class="comment-body">
                    <div class="comment-meta">
                        <span class="comment-author">${displayName}</span>
                        <span class="comment-time">${timeStr}</span>
                        ${isOwner ? `<button class="comment-delete-btn" title="Xóa">🗑️</button>` : ''}
                    </div>
                    <div class="comment-text">${escapeHtml(cmt.text)}</div>
                </div>`;

            if (isOwner) {
                item.querySelector('.comment-delete-btn').addEventListener('click', () => {
                    deleteComment(imgId, cmt.id);
                });
            }

            commentList.appendChild(item);
        });

        // Scroll to latest
        commentList.scrollTop = commentList.scrollHeight;
    }

    function escapeHtml(text) {
        return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function submitComment(imgId) {
        const text = commentInput.value.trim();
        if (!text || !currentUser) return;

        const profile = JSON.parse(localStorage.getItem(getProfileKey(currentUser)) || '{}');
        const comments = getComments(imgId);
        const newComment = {
            id: Date.now(),
            author: currentUser,
            nickname: profile.nickname || currentUser,
            text,
            time: new Date().toISOString()
        };
        comments.push(newComment);
        localStorage.setItem(getCommentKey(imgId), JSON.stringify(comments));
        logActivity(currentUser, '💬', `Đã bình luận về một bức ảnh`);

        commentInput.value = '';
        renderComments(imgId);
    }

    function deleteComment(imgId, cmtId) {
        let comments = getComments(imgId);
        comments = comments.filter(c => c.id !== cmtId);
        localStorage.setItem(getCommentKey(imgId), JSON.stringify(comments));
        renderComments(imgId);
    }

    submitCommentBtn.addEventListener('click', () => {
        const imgId = currentImagesList[currentImageIndex]?.id;
        if (imgId !== undefined) submitComment(imgId);
    });

    commentInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const imgId = currentImagesList[currentImageIndex]?.id;
            if (imgId !== undefined) submitComment(imgId);
        }
    });

    // ==========================================
    // PHOTO EDITOR LOGIC
    // ==========================================

    lightboxEditBtn.addEventListener('click', () => {
        if (!currentUser) {
            alert('Bạn cần đăng nhập để chỉnh sửa ảnh!');
            return;
        }
        
        lightboxModal.classList.remove('show');
        if (isSlideshowPlaying) toggleSlideshow();

        const currentDataUrl = currentImagesList[currentImageIndex].dataUrl;
        editorImg.src = currentDataUrl;
        
        editorModal.classList.add('show');
        currentFilterCSS = 'none';
        editorImg.style.filter = currentFilterCSS;
        
        // Initialize Cropper
        if (cropper) cropper.destroy();
        cropper = new Cropper(editorImg, {
            viewMode: 1,
            autoCropArea: 1,
            responsive: true,
            background: false
        });
    });

    function closeEditor() {
        if (cropper) { cropper.destroy(); cropper = null; }
        editorImg.src = '';
    }

    btnRotateLeft.addEventListener('click', () => { if (cropper) cropper.rotate(-90); });
    btnRotateRight.addEventListener('click', () => { if (cropper) cropper.rotate(90); });
    btnFilterGrayscale.addEventListener('click', () => applyFilter('grayscale(100%)'));
    btnFilterSepia.addEventListener('click', () => applyFilter('sepia(80%)'));
    btnFilterReset.addEventListener('click', () => applyFilter('none'));

    function applyFilter(filterString) {
        currentFilterCSS = filterString;
        const cropperContainer = document.querySelector('.cropper-canvas');
        if (cropperContainer) cropperContainer.style.filter = filterString;
    }

    btnSaveEdit.addEventListener('click', async () => {
        if (!cropper) return;
        btnSaveEdit.textContent = 'Đang lưu...';

        // Lấy canvas ra để render filter
        const croppedCanvas = cropper.getCroppedCanvas();
        
        // Nếu có filter thì vẽ lại filter lên canvas mới
        let finalCanvas = croppedCanvas;
        if (currentFilterCSS !== 'none') {
            finalCanvas = document.createElement('canvas');
            finalCanvas.width = croppedCanvas.width;
            finalCanvas.height = croppedCanvas.height;
            const ctx = finalCanvas.getContext('2d');
            ctx.filter = currentFilterCSS;
            ctx.drawImage(croppedCanvas, 0, 0);
        }

        const dataUrl = finalCanvas.toDataURL('image/webp', 0.9);
        const originalImg = currentImagesList[currentImageIndex];

        const newData = {
            id: Date.now(),
            dataUrl: dataUrl,
            dateAdded: new Date().toISOString(),
            uploader: currentUser,
            caption: originalImg.caption ? originalImg.caption + ' (Edit)' : 'Ảnh đã chỉnh sửa',
            hashtag: originalImg.hashtag
        };

        const transaction = db.transaction([STORE_NAME], "readwrite");
        const objectStore = transaction.objectStore(STORE_NAME);
        const req = objectStore.add(newData);

        req.onsuccess = () => {
            logActivity(currentUser, '✏️', 'Đã chỉnh sửa & lưu một bức ảnh');
            closeEditor();
            editorModal.classList.remove('show');
            btnSaveEdit.textContent = 'Lưu (Tạo Bản Sao Mới)';
            loadImages();
        };
    });

    // ==========================================
    // AUTHENTICATION LOGIC (Mock setup)
    // ==========================================
    
    // Tabs switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            currentAuthMode = btn.getAttribute('data-tab');
            authSubmitBtn.textContent = currentAuthMode === 'login' ? 'Đăng Nhập' : 'Tạo Tài Khoản';
            authMessage.textContent = '';
        });
    });

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        
        if (currentAuthMode === 'register') {
            // Mock Register
            if (localStorage.getItem('user_' + username)) {
                authMessage.textContent = "Tên đăng nhập đã tồn tại!";
                return;
            }
            localStorage.setItem('user_' + username, password);
            // Lưu ngày tạo tài khoản
            const existingProfile = JSON.parse(localStorage.getItem(getProfileKey(username)) || '{}');
            if (!existingProfile.joinedDate) {
                existingProfile.joinedDate = new Date().toISOString();
                localStorage.setItem(getProfileKey(username), JSON.stringify(existingProfile));
            }
            authMessage.style.color = "#4CAF50";
            authMessage.textContent = "Đăng ký thành công! Hãy đăng nhập.";
            setTimeout(() => {
                document.querySelector('[data-tab="login"]').click();
            }, 1000);
        } else {
            // Mock Login
            const savedPassword = localStorage.getItem('user_' + username);
            if (savedPassword && savedPassword === password) {
                loginConfirm(username);
            } else {
                authMessage.style.color = "var(--accent-red)";
                authMessage.textContent = "Sai tên đăng nhập hoặc mật khẩu!";
            }
        }
    });

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        checkAuth();
        loadImages();
    });

    function loginConfirm(username) {
        localStorage.setItem('currentUser', username);
        // Gán ngày tạo tài khoản nếu chưa có
        const existingProfile = JSON.parse(localStorage.getItem(getProfileKey(username)) || '{}');
        if (!existingProfile.joinedDate) {
            existingProfile.joinedDate = new Date().toISOString();
            localStorage.setItem(getProfileKey(username), JSON.stringify(existingProfile));
        }
        logActivity(username, '🔑', 'Đăng nhập thành công');
        authModal.classList.remove('show');
        authForm.reset();
        authMessage.textContent = '';
        checkAuth();
        loadImages();
    }

    function checkAuth() {
        currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
            authBtn.style.display = 'none';
            profileBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'inline-block';
            addImgBtn.style.display = 'inline-block';
            userGreeting.style.display = 'inline-block';

            // Hiển thị nickname nếu có
            const profile = JSON.parse(localStorage.getItem(getProfileKey(currentUser)) || '{}');
            const displayName = profile.nickname || currentUser;
            usernameDisplay.textContent = displayName;
            emptyState.innerHTML = '<div class="empty-icon">📸</div><p>Góc Ảnh Sinh Hoạt Chung</p><p>Chưa có ai đăng hình cả. Hãy là người tiên phong!</p>';
            if(typeof window.updateStats === 'function') window.updateStats();
        } else {
            authBtn.style.display = 'inline-block';
            profileBtn.style.display = 'none';
            logoutBtn.style.display = 'none';
            addImgBtn.style.display = 'none';
            userGreeting.style.display = 'none';
            emptyState.innerHTML = '<div class="empty-icon">🔒</div><p>Khu Vực Bị Khóa</p><p>Vui lòng đăng nhập để xem những kỷ niệm của tập thể nhé!</p>';
        }
    }

    // ==========================================
    // PROFILE LOGIC
    // ==========================================

    // Profile tab switching
    document.querySelectorAll('.profile-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.profile-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.profile-tab-content').forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('ptab-' + btn.dataset.ptab).classList.add('active');
        });
    });

    function openProfileModal() {
        if (!currentUser) return;
        const profile = JSON.parse(localStorage.getItem(getProfileKey(currentUser)) || '{}');

        // Fill header
        profileDisplayName.textContent = profile.nickname || currentUser;
        profileBioDisplay.textContent = profile.bio || 'Chưa có bio...';
        const joined = profile.joinedDate ? new Date(profile.joinedDate) : new Date();
        profileJoinedDate.textContent = '🗓️ Tham gia: ' + joined.toLocaleDateString('vi-VN');

        // Avatar
        if (profile.avatar) {
            profileAvatarDisplay.innerHTML = `<img src="${profile.avatar}" alt="avatar">`;
        } else {
            profileAvatarDisplay.innerHTML = '👤';
        }

        // Fill form fields
        pfNickname.value = profile.nickname || '';
        pfBio.value = profile.bio || '';
        pfDob.value = profile.dob || '';
        pfLocation.value = profile.location || '';
        pfHobbies.value = profile.hobbies || '';
        pfWebsite.value = profile.website || '';

        // Security tab
        secUsername.textContent = currentUser;
        secJoined.textContent = joined.toLocaleString('vi-VN');
        secPassword.textContent = '••••••••';
        let isPasswordVisible = false;
        togglePasswordBtn.onclick = () => {
            isPasswordVisible = !isPasswordVisible;
            if (isPasswordVisible) {
                secPassword.textContent = localStorage.getItem('user_' + currentUser) || '(không rõ)';
                togglePasswordBtn.innerHTML = '🚫 Ẩn';
            } else {
                secPassword.textContent = '••••••••';
                togglePasswordBtn.innerHTML = '👁️ Hiện';
            }
        };

        // Activity tab
        renderActivity();

        // Reset to first tab
        document.querySelectorAll('.profile-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.profile-tab-content').forEach(t => t.classList.remove('active'));
        document.querySelector('[data-ptab="info"]').classList.add('active');
        document.getElementById('ptab-info').classList.add('active');

        profileModal.classList.add('show');
    }

    function renderActivity() {
        const acts = JSON.parse(localStorage.getItem(getActivityKey(currentUser)) || '[]');
        if (acts.length === 0) {
            recentActivityList.innerHTML = '<p style="text-align:center; color: var(--text-muted); padding: 2rem;">Chưa có hoạt động nào gần đây.</p>';
            return;
        }
        recentActivityList.innerHTML = '';
        acts.forEach(act => {
            const d = new Date(act.time);
            const timeStr = d.toLocaleString('vi-VN');
            const item = document.createElement('div');
            item.className = 'activity-item';
            item.innerHTML = `
                <span class="act-icon">${act.icon}</span>
                <div class="act-info">
                    <div class="act-title">${act.title}</div>
                    <div class="act-time">${timeStr}</div>
                </div>`;
            recentActivityList.appendChild(item);
        });
    }

    // Avatar upload
    avatarUploadInput.addEventListener('change', function() {
        const file = this.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            profileAvatarDisplay.innerHTML = `<img src="${e.target.result}">`;
            // Save to profile temporarily (will be saved on saveProfile)
            avatarUploadInput.dataset.pendingAvatar = e.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Save profile
    saveProfileBtn.addEventListener('click', () => {
        if (!currentUser) return;
        const profile = JSON.parse(localStorage.getItem(getProfileKey(currentUser)) || '{}');
        
        profile.nickname = pfNickname.value.trim() || currentUser;
        profile.bio = pfBio.value.trim();
        profile.dob = pfDob.value;
        profile.location = pfLocation.value.trim();
        profile.hobbies = pfHobbies.value.trim();
        profile.website = pfWebsite.value.trim();
        if (avatarUploadInput.dataset.pendingAvatar) {
            profile.avatar = avatarUploadInput.dataset.pendingAvatar;
            avatarUploadInput.dataset.pendingAvatar = '';
        }
        if (!profile.joinedDate) profile.joinedDate = new Date().toISOString();

        localStorage.setItem(getProfileKey(currentUser), JSON.stringify(profile));
        logActivity(currentUser, '📝', 'Cập nhật hồ sơ cá nhân');
        
        // Update header display
        usernameDisplay.textContent = profile.nickname;
        profileDisplayName.textContent = profile.nickname;
        profileBioDisplay.textContent = profile.bio || 'Chưa có bio...';

        saveProfileBtn.textContent = 'Đã lưu ✓';
        setTimeout(() => { saveProfileBtn.textContent = 'Lưu Hồ Sơ ✓'; }, 2000);
    });

    // Change password
    changePasswordBtn.addEventListener('click', () => {
        const oldPw = oldPasswordInput.value.trim();
        const newPw = newPasswordInput.value.trim();
        const confirmPw = confirmPasswordInput.value.trim();
        const storedPw = localStorage.getItem('user_' + currentUser);

        if (!oldPw || !newPw || !confirmPw) {
            changePasswordMsg.style.color = 'var(--accent-neon)';
            changePasswordMsg.textContent = 'Vui lòng diền đầy đủ các trường!';
            return;
        }
        if (oldPw !== storedPw) {
            changePasswordMsg.style.color = 'var(--accent-neon)';
            changePasswordMsg.textContent = 'Mật khẩu cũ không chính xác!';
            return;
        }
        if (newPw !== confirmPw) {
            changePasswordMsg.style.color = 'var(--accent-neon)';
            changePasswordMsg.textContent = 'Mật khẩu mới không khớp!';
            return;
        }
        localStorage.setItem('user_' + currentUser, newPw);
        logActivity(currentUser, '🔐', 'Thay đổi mật khẩu thành công');
        changePasswordMsg.style.color = '#4CAF50';
        changePasswordMsg.textContent = 'Mật khẩu đã được thay đổi thành công!';
        oldPasswordInput.value = ''; newPasswordInput.value = ''; confirmPasswordInput.value = '';
        setTimeout(() => { changePasswordMsg.textContent = ''; }, 3000);
    });

    // ==========================================
    // UPLOAD LOGIC
    // ==========================================

    // Kéo thả files
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, preventDefaults, false);
    });
    function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => dropzone.classList.add('dragover'), false);
    });
    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => dropzone.classList.remove('dragover'), false);
    });

    dropzone.addEventListener('drop', (e) => {
        let dt = e.dataTransfer;
        let files = dt.files;
        handleFiles(files);
    });

    imgUpload.addEventListener('change', function(e) {
        handleFiles(this.files);
    });

    async function handleFiles(files) {
        uploadStatusText.textContent = 'Đang xử lý tệp...';
        uploadProgressContainer.style.display = 'block';
        uploadProgressBar.style.width = '0%';

        const incomingFiles = Array.from(files);
        for(let file of incomingFiles) {
            if (file.type.startsWith('image/')) {
                filesToUpload.push(file);
            } else if (file.name.toLowerCase().endsWith('.heic')) {
                try {
                    const blob = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.8 });
                    const blobArray = Array.isArray(blob) ? blob : [blob];
                    blobArray.forEach(b => {
                        filesToUpload.push(new File([b], file.name.replace(/\.heic$/i, ".jpeg"), { type: "image/jpeg" }));
                    });
                } catch (e) {
                    console.error("HEIC convert error: ", e);
                    alert(`Không thể đọc file: ${file.name}`);
                }
            }
        }
        
        uploadProgressContainer.style.display = 'none';
        renderUploadPreview();
    }

    function renderUploadPreview() {
        previewContainer.innerHTML = '';
        if (filesToUpload.length > 0) {
            previewContainer.style.border = 'none';
        } else {
            previewContainer.style.border = '1px dashed var(--border-color)';
        }
        
        filesToUpload.forEach(file => {
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = document.createElement('img');
                img.src = e.target.result;
                previewContainer.appendChild(img);
            }
            reader.readAsDataURL(file);
        });
    }

    function resetUploadForm() {
        uploadForm.reset();
        filesToUpload = [];
        renderUploadPreview();
        uploadProgressContainer.style.display = 'none';
        uploadProgressBar.style.width = '0%';
    }

    // Hàm nén ảnh bằng Canvas
    function compressImage(file, maxWidth = 1920, quality = 0.8) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = event => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    resolve(canvas.toDataURL('image/webp', quality));
                };
            };
        });
    }

    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (filesToUpload.length === 0) return;

        submitUploadBtn.disabled = true;
        uploadProgressContainer.style.display = 'block';
        
        let rawHashtag = imgHashtag.value.trim().replace(/\s+/g, '');
        if (rawHashtag && !rawHashtag.startsWith('#')) rawHashtag = '#' + rawHashtag;
        if (!rawHashtag) rawHashtag = '#Random';

        let total = filesToUpload.length;
        let successCount = 0;

        for (let i = 0; i < total; i++) {
            const file = filesToUpload[i];
            uploadStatusText.textContent = `Đang nén ảnh ${i + 1} / ${total}...`;
            
            const compressedDataUrl = await compressImage(file);
            
            const imageData = {
                id: Date.now() + i, 
                dataUrl: compressedDataUrl,
                dateAdded: new Date().toISOString(),
                uploader: currentUser || 'Unknown',
                caption: imgCaption.value.trim() || '',
                hashtag: rawHashtag,
                isPrivate: imgIsPrivate ? imgIsPrivate.checked : false,
                albumId: uploadAlbumSelect ? uploadAlbumSelect.value : '',
                isDeleted: false
            };

            await new Promise((resolve, reject) => {
                const transaction = db.transaction([STORE_NAME], "readwrite");
                const objectStore = transaction.objectStore(STORE_NAME);
                const req = objectStore.add(imageData);
                req.onsuccess = () => resolve();
                req.onerror = () => reject();
            });

            successCount++;
            uploadProgressBar.style.width = `${(successCount / total) * 100}%`;
        }
        
        uploadStatusText.textContent = 'Hoàn tất!';
        const hashtag = rawHashtag;
        logActivity(currentUser, '📸', `Đã tải lên ${total} ảnh mới (${hashtag})`);
        setTimeout(() => {
            uploadModal.classList.remove('show');
            resetUploadForm();
            submitUploadBtn.disabled = false;
            submitUploadBtn.textContent = 'Lưu Hình Ảnh';
            loadImages();
        }, 800);
    });

    searchInput.addEventListener('input', () => loadImages());
    sortSelect.addEventListener('change', () => loadImages());
    filterHashtag.addEventListener('change', () => loadImages());

    // ==========================================
    // INDEXEDDB LOGIC & ALBUMS & TRASH & STATS
    // ==========================================
    const request = indexedDB.open(DB_NAME, 2);

    request.onerror = (event) => {
        console.error("Database error: " + event.target.errorCode);
        alert('Trình duyệt không hỗ trợ IndexedDB.');
    };

    request.onupgradeneeded = (event) => {
        db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
            const objectStore = db.createObjectStore(STORE_NAME, { keyPath: "id" });
            objectStore.createIndex("dateAdded", "dateAdded", { unique: false });
        }
        if (!db.objectStoreNames.contains('albums')) {
            db.createObjectStore('albums', { keyPath: "id" });
        }
    };

    request.onsuccess = (event) => {
        db = event.target.result;
        loadAlbums();
        loadImages();
        checkAuth(); // Check auth after db loads
    };

    window.updateStats = function() {
        if (!currentUser) return;
        const transaction = db.transaction([STORE_NAME], "readonly");
        const objectStore = transaction.objectStore(STORE_NAME);
        const req = objectStore.getAll();
        req.onsuccess = (event) => {
            const images = event.target.result || [];
            const userImages = images.filter(img => img.uploader === currentUser);
            const activeImages = userImages.filter(img => !img.isDeleted);
            const trashImages = userImages.filter(img => img.isDeleted);
            
            if(statTotalPhotos) statTotalPhotos.textContent = activeImages.length;
            if(statTotalTrash) statTotalTrash.textContent = trashImages.length;
            if(trashCountBadge) trashCountBadge.textContent = trashImages.length;

            let totalBytes = 0;
            userImages.forEach(img => {
                if (img.dataUrl) {
                    const base64Length = img.dataUrl.length - (img.dataUrl.indexOf(',') + 1);
                    const padding = (img.dataUrl.charAt(img.dataUrl.length - 2) === '=') ? 2 : ((img.dataUrl.charAt(img.dataUrl.length - 1) === '=') ? 1 : 0);
                    totalBytes += (base64Length * 0.75) - padding;
                }
            });
            const mb = (totalBytes / (1024 * 1024)).toFixed(2);
            if(statTotalSpace) statTotalSpace.textContent = mb + ' MB';
        }
    }

    // Album Logic
    function loadAlbums() {
        const transaction = db.transaction(['albums'], "readonly");
        const req = transaction.objectStore('albums').getAll();
        req.onsuccess = (event) => {
            const albums = event.target.result || [];
            
            // Render Upload Select
            const currentUploadAlbum = uploadAlbumSelect ? uploadAlbumSelect.value : '';
            if (uploadAlbumSelect) {
                uploadAlbumSelect.innerHTML = '<option value="">(Không cho vào Album)</option>';
                albums.filter(a => a.uploader === currentUser).forEach(a => {
                    const opt = document.createElement('option');
                    opt.value = a.id; opt.textContent = a.name;
                    if(a.id == currentUploadAlbum) opt.selected = true;
                    uploadAlbumSelect.appendChild(opt);
                });
            }

            // Render Sidebar
            if (albumListContainer) {
                const viewAllLi = albumListContainer.querySelector('li').outerHTML;
                albumListContainer.innerHTML = viewAllLi;
                const viewAll = albumListContainer.querySelector('#viewAllAlbumsBtn');
                if (viewAll) viewAll.addEventListener('click', () => { 
                    currentAlbumId = 'all'; viewMode = 'gallery'; 
                    document.querySelectorAll('#albumListContainer li').forEach(li => li.classList.remove('selected'));
                    viewAll.closest('li').classList.add('selected');
                    if(trashViewBtn) trashViewBtn.classList.remove('active');
                    if(downloadCurrentAlbumBtn) downloadCurrentAlbumBtn.style.display = 'none';
                    loadImages(); 
                });

                albums.forEach(album => {
                    const isMyAlbum = album.uploader === currentUser;
                    const li = document.createElement('li');
                    if (currentAlbumId == album.id) li.classList.add('selected');
                    li.innerHTML = `<span class="status-dot ${isMyAlbum ? 'active' : 'offline'}"></span>
                        <div class="user-info"><b>📁 ${album.name}</b><p>${album.uploader}</p></div>`;
                    li.addEventListener('click', () => {
                        currentAlbumId = album.id; viewMode = 'gallery';
                        document.querySelectorAll('#albumListContainer li').forEach(l => l.classList.remove('selected'));
                        li.classList.add('selected');
                        if(trashViewBtn) trashViewBtn.classList.remove('active');
                        if(downloadCurrentAlbumBtn) downloadCurrentAlbumBtn.style.display = 'flex';
                        loadImages();
                    });
                    albumListContainer.appendChild(li);
                });
            }
        }
    }

    if (createAlbumBtn) createAlbumBtn.addEventListener('click', () => { 
        if(!currentUser) { alert('Vui lòng đăng nhập!'); return; }
        if(albumModal) albumModal.classList.add('show'); 
    });
    if (confirmCreateAlbumBtn) confirmCreateAlbumBtn.addEventListener('click', () => {
        const name = newAlbumName.value.trim();
        if(!name) return;
        const albumData = { id: Date.now(), name: name, uploader: currentUser, date: new Date().toISOString() };
        db.transaction(['albums'], "readwrite").objectStore('albums').add(albumData).onsuccess = () => {
            if(albumModal) albumModal.classList.remove('show');
            newAlbumName.value = '';
            loadAlbums();
            logActivity(currentUser, '📁', `Đã tạo album mới: ${name}`);
        }
    });

    if (trashViewBtn) trashViewBtn.addEventListener('click', () => {
        if(!currentUser) { alert('Vui lòng đăng nhập!'); return; }
        viewMode = 'trash';
        document.querySelectorAll('#albumListContainer li').forEach(l => l.classList.remove('selected'));
        trashViewBtn.classList.add('active');
        if(downloadCurrentAlbumBtn) downloadCurrentAlbumBtn.style.display = 'none';
        loadImages();
    });
    
    function saveImage(imageData, btnElement) {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const objectStore = transaction.objectStore(STORE_NAME);
        const req = objectStore.add(imageData);

        req.onsuccess = () => {
            uploadModal.classList.remove('show');
            resetUploadForm();
            btnElement.textContent = 'Lưu Hình Ảnh';
            loadImages();
        };

        req.onerror = (e) => {
            alert('Không thể lưu hình ảnh. Kích thước có thể quá lớn.');
            console.error(e);
            btnElement.textContent = 'Lưu Hình Ảnh';
        }
    }

    function deleteImage(id, hard = false) {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const objectStore = transaction.objectStore(STORE_NAME);
        
        if (hard) {
            const req = objectStore.delete(id);
            req.onsuccess = () => {
                logActivity(currentUser, '🔥', 'Đã xóa vĩnh viễn một bức ảnh');
                loadImages(); window.updateStats();
            };
        } else {
            const getReq = objectStore.get(id);
            getReq.onsuccess = (e) => {
                const img = e.target.result;
                if (!img) return;
                img.isDeleted = true;
                const putReq = objectStore.put(img);
                putReq.onsuccess = () => {
                    logActivity(currentUser, '🗑️', 'Đã đưa ảnh vào thùng rác');
                    loadImages(); window.updateStats();
                }
            }
        }
    }

    function restoreImage(id) {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const objectStore = transaction.objectStore(STORE_NAME);
        const getReq = objectStore.get(id);
        getReq.onsuccess = (e) => {
            const img = e.target.result;
            if (!img) return;
            img.isDeleted = false;
            objectStore.put(img).onsuccess = () => {
                logActivity(currentUser, '♻️', 'Đã khôi phục ảnh');
                loadImages(); window.updateStats();
            }
        }
    }

    function loadImages() {
        const transaction = db.transaction([STORE_NAME], "readonly");
        const objectStore = transaction.objectStore(STORE_NAME);
        const req = objectStore.getAll();

        req.onsuccess = (event) => {
            let images = event.target.result;
            
            // Build dynamic list of unique hashtags
            const uniqueHashtags = new Set(images.map(img => img.hashtag).filter(Boolean));
            
            // Re-render select options
            const currentFilter = filterHashtag.value;
            filterHashtag.innerHTML = '<option value="all">Tất cả bài đăng</option>';
            uniqueHashtags.forEach(tag => {
                const opt = document.createElement('option');
                opt.value = tag;
                opt.textContent = tag;
                if(tag === currentFilter) opt.selected = true;
                filterHashtag.appendChild(opt);
            });
            
            // Re-render sidebar tags
            const dynamicTagsContainer = document.getElementById('dynamicTagsContainer');
            if (dynamicTagsContainer) {
                dynamicTagsContainer.innerHTML = '';
                uniqueHashtags.forEach(tag => {
                    const span = document.createElement('span');
                    span.className = 'tag';
                    span.textContent = tag;
                    span.addEventListener('click', () => {
                        filterHashtag.value = tag;
                        loadImages(); // Re-trigger filter
                    });
                    dynamicTagsContainer.appendChild(span);
                });
            }

            if (!currentUser) {
                // Guests see nothing (locked area)
                images = [];
            } else {
                if (viewMode === 'trash') {
                    images = images.filter(img => img.isDeleted && img.uploader === currentUser);
                } else {
                    images = images.filter(img => !img.isDeleted);
                    // Lọc Quyền riêng tư
                    images = images.filter(img => !img.isPrivate || img.uploader === currentUser);
                    // Lọc Thuộc Folder/Album 
                    if (currentAlbumId !== 'all') {
                        images = images.filter(img => String(img.albumId) === String(currentAlbumId));
                    }
                    
                    const finalFilter = filterHashtag.value;
                    if(finalFilter !== 'all') {
                        images = images.filter(img => img.hashtag === finalFilter);
                    }
                    const searchTerm = searchInput.value.trim().toLowerCase();
                    if(searchTerm) {
                        images = images.filter(img => 
                            (img.caption && img.caption.toLowerCase().includes(searchTerm)) ||
                            (img.hashtag && img.hashtag.toLowerCase().includes(searchTerm)) ||
                            (img.uploader && img.uploader.toLowerCase().includes(searchTerm))
                        );
                    }
                }
            }
            displayImages(images);
            if(window.updateStats) window.updateStats();
        };
    }

    function displayImages(images) {
        galleryGrid.innerHTML = ''; 

        if (images.length === 0) {
            galleryGrid.appendChild(emptyState);
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        const sortOrder = sortSelect.value;
        if (sortOrder === 'timeline') {
            images.sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());
        } else {
            images.sort((a, b) => {
                const dateA = new Date(a.dateAdded).getTime();
                const dateB = new Date(b.dateAdded).getTime();
                return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
            });
        }

        // Gán mảng danh sách đang chiếu cho logic Slideshow
        currentImagesList = images;

        let currentMonthYear = '';

        images.forEach((img, index) => {
            const d = new Date(img.dateAdded);
            const renderDate = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getFullYear()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
            
            if (sortOrder === 'timeline') {
                const monthYear = `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;
                if (monthYear !== currentMonthYear) {
                    currentMonthYear = monthYear;
                    const headerDiv = document.createElement('div');
                    headerDiv.className = 'timeline-header';
                    const imgCount = images.filter(i => {
                        const id = new Date(i.dateAdded);
                        return `Tháng ${id.getMonth() + 1}, ${id.getFullYear()}` === monthYear;
                    }).length;
                    headerDiv.innerHTML = `📅 ${monthYear} <span>${imgCount} kỷ niệm</span>`;
                    galleryGrid.appendChild(headerDiv);
                }
            }

            const div = document.createElement('div');
            div.className = 'gallery-item';
            const uploader = img.uploader || '11A10';

            const showDeleteBtn = (currentUser === uploader) ? 'flex' : 'none';
            const caption = img.caption ? `<div class="item-caption">"${img.caption}"</div>` : '';
            const hashtag = img.hashtag || '#Random';

            // Build social summary
            const reactions = JSON.parse(localStorage.getItem(`reactions_${img.id}`) || '{}');
            const comments  = JSON.parse(localStorage.getItem(`comments_${img.id}`) || '[]');
            const totalReacts = Object.values(reactions).reduce((s, arr) => s + arr.length, 0);
            const topEmoji = Object.entries(reactions).sort((a,b) => b[1].length - a[1].length)[0];
            const socialBadge = (totalReacts > 0 || comments.length > 0) ? `
                <div class="card-social-badge">
                    ${totalReacts > 0 ? `<span>${topEmoji ? topEmoji[0] : '❤️'} ${totalReacts}</span>` : ''}
                    ${comments.length > 0 ? `<span>💬 ${comments.length}</span>` : ''}
                </div>` : '';

            // Gán dữ kiện vào DOM
            div.innerHTML = `
                <img src="${img.dataUrl}" alt="Gallery Image" loading="lazy">
                ${socialBadge}
                <div class="overlay has-caption">
                    <div class="item-info">
                        <span class="item-date">${renderDate} <span style="float:right; color: var(--accent-neon); font-weight:bold;">${hashtag}</span></span>
                        ${caption}
                        <div style="font-size:0.85rem; color:var(--text-muted); margin-top:6px; font-weight: 300;">Đăng tải bởi: <b style="color:var(--accent-neon); font-size: 0.95rem;">${uploader}</b></div>
                    </div>
                    <div style="display: flex; gap: 5px; flex-shrink: 0;">
                        ${viewMode === 'trash' ? 
                          `<button class="delete-img-btn restore-btn" data-id="${img.id}" title="Khôi phục" style="background: rgba(0,255,100,0.2); border-color: #00e676;">♻️</button>
                           <button class="delete-img-btn hard-delete-btn" data-id="${img.id}" title="Xóa vĩnh viễn" style="background: rgba(255,0,0,0.5);">🔥</button>` 
                          : `<button class="delete-img-btn soft-delete-btn" data-id="${img.id}" title="Xóa ảnh này" style="display: ${showDeleteBtn}">&#10006;</button>`
                        }
                    </div>
                </div>
            `;
            
            // Xoá Event
            div.style.animationDelay = `${(index % 10) * 0.05}s`;
            
            const softDel = div.querySelector('.soft-delete-btn');
            if (softDel) softDel.addEventListener('click', (e) => { e.stopPropagation(); if(confirm('Gắn nhãn Xóa cho bức ảnh này và di chuyển vào Thùng rác?')) deleteImage(Number(e.target.dataset.id), false); });
            
            const hardDel = div.querySelector('.hard-delete-btn');
            if (hardDel) hardDel.addEventListener('click', (e) => { e.stopPropagation(); if(confirm('⚠️ Cảnh báo! Bạn sắp xóa VĨNH VIỄN bức ảnh này. Bạn có chắc không?')) deleteImage(Number(e.target.dataset.id), true); });

            const restoreBtn = div.querySelector('.restore-btn');
            if (restoreBtn) restoreBtn.addEventListener('click', (e) => { e.stopPropagation(); restoreImage(Number(e.target.dataset.id)); });

            // Lightbox Event
            div.addEventListener('click', () => {
                showLightboxImage(index);
                lightboxModal.classList.add('show');
            });

            galleryGrid.appendChild(div);
        });
    }

    // ==========================================
    // HELP CENTER LOGIC
    // ==========================================

    const helpModal = document.getElementById('helpModal');
    const helpBtn = document.getElementById('helpBtn');

    helpBtn.addEventListener('click', () => openHelpModal('faq'));

    function openHelpModal(tab = 'faq') {
        // Switch to requested tab
        document.querySelectorAll('.help-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.help-tab-content').forEach(t => t.classList.remove('active'));
        const targetBtn = document.querySelector(`[data-htab="${tab}"]`);
        const targetTab = document.getElementById(`htab-${tab}`);
        if (targetBtn) targetBtn.classList.add('active');
        if (targetTab) targetTab.classList.add('active');

        // Load feedback history
        renderFeedbackHistory();
        helpModal.classList.add('show');
    }

    // Help tab switching
    document.querySelectorAll('.help-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.help-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.help-tab-content').forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('htab-' + btn.dataset.htab).classList.add('active');
        });
    });

    // FAQ Accordion
    document.querySelectorAll('.faq-item').forEach(item => {
        item.querySelector('.faq-question').addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
        });
    });

    // Help Search Filter
    document.getElementById('helpSearchInput').addEventListener('input', function() {
        const term = this.value.toLowerCase().trim();
        // Switch to FAQ tab when searching
        if (term) {
            document.querySelectorAll('.help-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.help-tab-content').forEach(t => t.classList.remove('active'));
            document.querySelector('[data-htab="faq"]').classList.add('active');
            document.getElementById('htab-faq').classList.add('active');
        }
        document.querySelectorAll('.faq-item').forEach(item => {
            const text = item.textContent.toLowerCase();
            item.style.display = !term || text.includes(term) ? '' : 'none';
        });
    });

    // Feedback Form
    const submitFeedbackBtn = document.getElementById('submitFeedbackBtn');
    const feedbackMsg = document.getElementById('feedbackMsg');
    const feedbackHistorySection = document.getElementById('feedbackHistorySection');
    const feedbackHistoryEl = document.getElementById('feedbackHistory');

    submitFeedbackBtn.addEventListener('click', () => {
        const type = document.getElementById('feedbackType').value;
        const title = document.getElementById('feedbackTitle').value.trim();
        const content = document.getElementById('feedbackContent').value.trim();

        if (!title || !content) {
            feedbackMsg.style.color = 'var(--accent-neon)';
            feedbackMsg.textContent = 'Vui lòng điền đầy đủ tiêu đề và nội dung!';
            return;
        }

        const icons = { bug: '🐛', feature: '✨', question: '❓', praise: '❤️' };
        const feedback = {
            type, title, content,
            icon: icons[type] || '💬',
            time: new Date().toISOString(),
            user: currentUser || 'Khách'
        };

        let feedbacks = JSON.parse(localStorage.getItem('feedbacks_11a10') || '[]');
        feedbacks.unshift(feedback);
        if (feedbacks.length > 30) feedbacks = feedbacks.slice(0, 30);
        localStorage.setItem('feedbacks_11a10', JSON.stringify(feedbacks));

        feedbackMsg.style.color = '#4CAF50';
        feedbackMsg.textContent = '✅ Phản hồi đã được ghi lại! Cảm ơn bạn!';
        document.getElementById('feedbackTitle').value = '';
        document.getElementById('feedbackContent').value = '';
        renderFeedbackHistory();
        setTimeout(() => { feedbackMsg.textContent = ''; }, 4000);
    });

    function renderFeedbackHistory() {
        const feedbacks = JSON.parse(localStorage.getItem('feedbacks_11a10') || '[]');
        if (feedbacks.length === 0) {
            feedbackHistorySection.style.display = 'none';
            return;
        }
        feedbackHistorySection.style.display = 'block';
        feedbackHistoryEl.innerHTML = '';
        feedbacks.forEach(fb => {
            const d = new Date(fb.time);
            const item = document.createElement('div');
            item.className = 'activity-item';
            item.innerHTML = `
                <span class="act-icon">${fb.icon}</span>
                <div class="act-info">
                    <div class="act-title">${fb.title}</div>
                    <div class="act-time">${d.toLocaleString('vi-VN')} — ${fb.user}</div>
                </div>`;
            feedbackHistoryEl.appendChild(item);
        });
    }

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement.tagName;
        const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);
        const anyModalOpen = document.querySelector('.modal.show');

        // Esc key: close any open modal
        if (e.key === 'Escape' && anyModalOpen) {
            anyModalOpen.classList.remove('show');
            if (anyModalOpen.id === 'lightboxModal' && isSlideshowPlaying) toggleSlideshow();
            if (anyModalOpen.id === 'editorModal') closeEditor();
            return;
        }

        // Arrow keys in lightbox
        if (lightboxModal.classList.contains('show')) {
            if (e.key === 'ArrowLeft') showLightboxImage(currentImageIndex - 1);
            if (e.key === 'ArrowRight') showLightboxImage(currentImageIndex + 1);
            return;
        }

        // Editor shortcuts
        if (editorModal.classList.contains('show') && !isTyping) {
            if (e.key === 'l' || e.key === 'L') { if (cropper) cropper.rotate(-90); }
            if (e.key === 'r' || e.key === 'R') { if (cropper) cropper.rotate(90); }
            return;
        }

        if (isTyping) return;

        // Global shortcuts (not typing)
        if (e.key === '?' || e.key === '/') openHelpModal('faq');
        if ((e.key === 'u' || e.key === 'U') && currentUser) uploadModal.classList.add('show');
        if ((e.key === 'p' || e.key === 'P') && currentUser) openProfileModal();
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const si = document.getElementById('searchInput');
            if (si) si.focus();
        }
    });

    // ==========================================
    // JSZIP DOWNLOAD & SHARE
    // ==========================================
    if (downloadCurrentAlbumBtn) {
        downloadCurrentAlbumBtn.addEventListener('click', async () => {
            if (currentAlbumId === 'all') return;
            const originalBtnText = downloadCurrentAlbumBtn.innerHTML;
            downloadCurrentAlbumBtn.innerHTML = '⏳ Đang nén...';
            downloadCurrentAlbumBtn.disabled = true;

            const zip = new JSZip();
            const folder = zip.folder("Album_11A10_" + currentAlbumId);
            const imagesToDownload = currentImagesList;

            if (imagesToDownload.length === 0) {
                alert('Album này hiện chưa có ảnh nào!');
                downloadCurrentAlbumBtn.innerHTML = originalBtnText;
                downloadCurrentAlbumBtn.disabled = false;
                return;
            }

            for(let i=0; i<imagesToDownload.length; i++) {
                const img = imagesToDownload[i];
                if(img.dataUrl) {
                    const base64Data = img.dataUrl.split(',')[1];
                    folder.file(`image_${i+1}.jpg`, base64Data, {base64: true});
                }
            }

            zip.generateAsync({type:"blob"}).then(function(content) {
                saveAs(content, `Album_11A10_${currentAlbumId}.zip`);
                downloadCurrentAlbumBtn.innerHTML = originalBtnText;
                downloadCurrentAlbumBtn.disabled = false;
                logActivity(currentUser, '📥', `Đã tải xuống Album ZIP (${imagesToDownload.length} ảnh)`);
            });
        });
    }

    if (lightboxDownloadBtn) {
        lightboxDownloadBtn.addEventListener('click', () => {
            const img = currentImagesList[currentImageIndex];
            if (img && img.dataUrl) {
                saveAs(img.dataUrl, `11A10_Image_${img.id}.jpg`);
                logActivity(currentUser, '⬇️', 'Đã lưu một bức ảnh về máy tính');
            }
        });
    }

    if (lightboxShareBtn) {
        lightboxShareBtn.addEventListener('click', () => {
            const img = currentImagesList[currentImageIndex];
            if (img) {
                const fakeUrl = `${window.location.origin}${window.location.pathname}?album=${currentAlbumId}&img=${img.id}`;
                shareLinkInput.value = fakeUrl;
                shareMsg.textContent = '';
                shareModal.classList.add('show');
            }
        });
    }

    if (copyShareLinkBtn) {
        copyShareLinkBtn.addEventListener('click', () => {
            shareLinkInput.select();
            document.execCommand("copy");
            shareMsg.textContent = '✅ Đã copy Link Share!';
        });
    }

});

