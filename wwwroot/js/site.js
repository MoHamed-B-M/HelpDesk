// HelpDesk — Premium SaaS UI engine: motion, glassmorphism, SweetAlert2, sidebar and notifications
(function () {
    "use strict";

    // ---------- Shared helpers ----------

    function prefersReducedMotion() {
        return window.matchMedia
            && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function swalCustomClass() {
        return {
            popup: "hd-swal",
            confirmButton: "hd-swal-confirm",
            denyButton: "hd-swal-deny",
            cancelButton: "hd-swal-cancel"
        };
    }

    // ---------- Boot skeleton (quick cinematic transition) ----------

    function initBootSkeleton() {
        if (!document.getElementById("hdBootSkeleton")) {
            return;
        }

        document.body.classList.add("is-booting");
        window.setTimeout(function () {
            document.body.classList.remove("is-booting");
        }, 380);
    }

    // ---------- Scroll reveal ----------

    function initReveal() {
        var groups = [
            { selector: ".stat-card", animation: "zoom-in", duration: 700 },
            { selector: ".chart-card", animation: "fade-up", duration: 750 },
            { selector: ".hd-card:not(.stat-card):not(.chart-card)", animation: "fade-up", duration: 700 },
            { selector: ".hd-table", animation: "fade-up", duration: 650 },
            { selector: ".hd-table tbody tr", animation: "fade-left", duration: 500 },
            { selector: ".auth-feature-list li", animation: "fade-up", duration: 600 },
            { selector: "form:not(#notificationAntiforgery):not(.d-none)", animation: "fade-up", duration: 650 }
        ];

        groups.forEach(function (group) {
            document.querySelectorAll(group.selector).forEach(function (element, index) {
                if (element.hasAttribute("data-aos")) {
                    return;
                }

                element.setAttribute("data-aos", group.animation);
                element.setAttribute("data-aos-duration", String(group.duration));
                element.setAttribute("data-aos-delay", String(Math.min(index * 55, 350)));
                element.setAttribute("data-aos-once", "true");
            });
        });

        if (window.AOS) {
            window.AOS.init({
                duration: 700,
                easing: "ease-out-quart",
                offset: 35,
                delay: 40,
                once: true,
                disable: prefersReducedMotion()
            });

            window.setTimeout(function () {
                if (window.AOS.refreshHard) {
                    window.AOS.refreshHard();
                }
            }, 250);
        } else {
            // CSS fallback so content is never left invisible if the CDN is blocked.
            document.documentElement.classList.add("no-aos");
        }
    }

    // ---------- Collapsible sidebar ----------

    function initSidebar() {
        var toggle = document.getElementById("sidebarToggle");

        if (toggle) {
            var stored = null;
            try {
                stored = window.localStorage.getItem("hdSidebarCollapsed");
            } catch (error) {
                stored = null;
            }

            var collapsed = stored === "true";
            document.body.classList.toggle("sidebar-collapsed", collapsed);
            toggle.classList.toggle("is-collapsed", collapsed);
            toggle.setAttribute("aria-pressed", String(collapsed));

            toggle.addEventListener("click", function () {
                var next = !document.body.classList.contains("sidebar-collapsed");
                document.body.classList.toggle("sidebar-collapsed", next);
                toggle.classList.toggle("is-collapsed", next);
                toggle.setAttribute("aria-pressed", String(next));

                try {
                    window.localStorage.setItem("hdSidebarCollapsed", String(next));
                } catch (error) {
                    // Storage can be disabled; the visual toggle still works.
                }

                if (window.AOS && window.AOS.refreshHard) {
                    window.AOS.refreshHard();
                }
            });
        }

        // Server-rendered active states are authoritative; this is a fallback only.
        if (document.querySelector(".sidebar-nav .sidebar-link.active")) {
            return;
        }

        var path = window.location.pathname.replace(/\/$/, "") || "/";
        document.querySelectorAll(".sidebar-nav .sidebar-link[href]").forEach(function (link) {
            var href = (link.getAttribute("href") || "").split("?")[0].replace(/\/$/, "");
            if (href && href !== "/" && (path === href || path.indexOf(href + "/") === 0)) {
                link.classList.add("active");
            }
        });
    }

    // ---------- SweetAlert2 flash messages ----------

    function initFlashMessages() {
        var flashes = document.querySelectorAll("[data-hd-flash]");
        if (!flashes.length) {
            return;
        }

        flashes.forEach(function (element) {
            var message = element.getAttribute("data-hd-message") || "";
            var type = element.getAttribute("data-hd-flash") === "success" ? "success" : "error";

            if (!window.Swal || !message) {
                return;
            }

            element.style.display = "none";

            window.Swal.fire({
                toast: true,
                position: "top-end",
                icon: type,
                title: message,
                showConfirmButton: false,
                timer: 4200,
                timerProgressBar: true,
                customClass: swalCustomClass()
            });
        });
    }

    // ---------- SweetAlert2 confirmations ----------

    function initConfirmations() {
        document.querySelectorAll("form[data-confirm]").forEach(function (form) {
            if (form.getAttribute("data-hd-confirm-bound") === "true") {
                return;
            }
            form.setAttribute("data-hd-confirm-bound", "true");

            form.addEventListener("submit", function (event) {
                if (form.getAttribute("data-hd-confirmed") === "true") {
                    return;
                }

                event.preventDefault();
                event.stopImmediatePropagation();

                var message = form.getAttribute("data-confirm") || "Êtes-vous sûr ?";

                function proceed() {
                    form.setAttribute("data-hd-confirmed", "true");
                    if (typeof form.requestSubmit === "function") {
                        form.requestSubmit();
                    } else {
                        var submit = form.querySelector('[type="submit"]');
                        if (submit) {
                            submit.click();
                        }
                    }
                }

                if (!window.Swal) {
                    if (window.confirm(message)) {
                        proceed();
                    }
                    return;
                }

                window.Swal.fire({
                    title: "Confirmer l'action",
                    text: message,
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonText: "Oui, continuer",
                    cancelButtonText: "Annuler",
                    reverseButtons: true,
                    focusCancel: true,
                    customClass: swalCustomClass()
                }).then(function (result) {
                    if (result.isConfirmed) {
                        proceed();
                    }
                });
            });
        });
    }

    // ---------- Submit feedback ----------

    function initSubmitFeedback() {
        document.addEventListener("submit", function (event) {
            var form = event.target;

            if (!(form instanceof HTMLFormElement)) {
                return;
            }

            if (event.defaultPrevented
                || form.hasAttribute("data-no-loader")
                || form.id === "notificationAntiforgery") {
                return;
            }

            if ((form.method || "get").toLowerCase() !== "post") {
                return;
            }

            if (typeof form.checkValidity === "function" && !form.checkValidity()) {
                return;
            }

            var submit = form.querySelector('[type="submit"]:not([disabled])')
                || form.querySelector('[type="submit"]');

            if (submit && submit.disabled) {
                return;
            }

            document.body.classList.add("is-loading");
            if (submit) {
                submit.disabled = true;
            }

            if (window.Swal) {
                window.Swal.fire({
                    title: "Traitement en cours…",
                    text: "Veuillez patienter.",
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    customClass: swalCustomClass(),
                    didOpen: function () {
                        window.Swal.showLoading();
                    }
                });
            }

            // Never leave the UI blocked if navigation is interrupted.
            window.setTimeout(function () {
                document.body.classList.remove("is-loading");
                if (submit) {
                    submit.disabled = false;
                }
                if (window.Swal) {
                    window.Swal.close();
                }
            }, 12000);
        });

        window.addEventListener("pageshow", function (event) {
            if (event.persisted) {
                document.body.classList.remove("is-loading");
                if (window.Swal) {
                    window.Swal.close();
                }
            }
        });
    }

    // ---------- Login visual particles ----------

    function initAuthParticles() {
        var host = document.querySelector(".auth-particles");
        if (!host || host.childElementCount > 0) {
            return;
        }

        for (var index = 0; index < 26; index++) {
            var particle = document.createElement("span");
            var size = (4 + Math.random() * 8).toFixed(1);

            particle.className = "auth-particle";
            particle.style.left = (Math.random() * 100).toFixed(2) + "%";
            particle.style.top = (Math.random() * 100).toFixed(2) + "%";
            particle.style.width = size + "px";
            particle.style.height = size + "px";
            particle.style.animationDelay = (-Math.random() * 12).toFixed(2) + "s";
            particle.style.animationDuration = (9 + Math.random() * 10).toFixed(2) + "s";

            host.appendChild(particle);
        }
    }

    // ---------- Password reveal toggle ----------

    function initPasswordToggles() {
        document.querySelectorAll("[data-password-toggle]").forEach(function (button) {
            button.addEventListener("click", function () {
                var input = document.getElementById(button.getAttribute("data-password-toggle"));
                if (!input) {
                    return;
                }

                var shouldShow = input.type === "password";
                input.type = shouldShow ? "text" : "password";
                button.classList.toggle("is-visible", shouldShow);

                var label = shouldShow ? "Masquer le mot de passe" : "Afficher le mot de passe";
                button.setAttribute("aria-label", label);
                button.setAttribute("title", label);

                var icon = button.querySelector("i");
                if (icon) {
                    icon.className = shouldShow ? "bi bi-eye-slash" : "bi bi-eye";
                }
            });
        });
    }

    // ---------- Button ripple ----------

    function initButtonRipples() {
        document.addEventListener("click", function (event) {
            if (!(event.target instanceof Element)) {
                return;
            }

            var button = event.target.closest(".btn");
            if (!button || button.disabled || prefersReducedMotion()) {
                return;
            }

            var rect = button.getBoundingClientRect();
            var ripple = document.createElement("span");

            ripple.className = "btn-ripple";
            ripple.style.left = (event.clientX - rect.left) + "px";
            ripple.style.top = (event.clientY - rect.top) + "px";

            button.appendChild(ripple);
            window.setTimeout(function () {
                ripple.remove();
            }, 650);
        });
    }

    // ---------- Real-time notifications ----------

    var notificationState = {
        badge: null,
        list: null,
        unreadCount: 0,
        connection: null
    };

    function getAntiForgeryToken() {
        var input = document.querySelector(
            '#notificationAntiforgery input[name="__RequestVerificationToken"]'
        );
        return input ? input.value : "";
    }

    function setUnreadBadge(count) {
        notificationState.unreadCount = count;

        if (!notificationState.badge) {
            return;
        }

        if (count > 0) {
            notificationState.badge.textContent = count > 99 ? "99+" : String(count);
            notificationState.badge.classList.remove("d-none");
        } else {
            notificationState.badge.textContent = "0";
            notificationState.badge.classList.add("d-none");
        }
    }

    function formatNotificationDate(value) {
        if (!value) {
            return "";
        }

        var date = new Date(value);
        if (isNaN(date.getTime())) {
            return "";
        }

        return date.toLocaleString("fr-FR", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function isInternalLink(link) {
        return typeof link === "string" && link.charAt(0) === "/" && link.charAt(1) !== "/";
    }

    function buildNotificationItem(item) {
        var wrapper = document.createElement("div");
        wrapper.className = "notification-item" + (item.isRead ? "" : " unread");
        wrapper.setAttribute("data-notification-id", String(item.id || ""));

        var link = document.createElement("a");
        link.className = "notification-link";
        link.href = isInternalLink(item.link) ? item.link : "#";
        link.addEventListener("click", function (event) {
            event.preventDefault();
            if (!isInternalLink(item.link)) {
                return;
            }
            markNotificationRead(item.id).then(function () {
                window.location.assign(item.link);
            });
        });

        var icon = document.createElement("span");
        icon.className = "notification-icon";
        var iconGlyph = document.createElement("i");
        iconGlyph.className = "bi " + (item.isRead ? "bi-envelope-open" : "bi-envelope-fill");
        icon.appendChild(iconGlyph);

        var content = document.createElement("span");
        content.className = "notification-content";

        var message = document.createElement("span");
        message.className = "notification-message";
        message.textContent = item.message || "";

        var time = document.createElement("small");
        time.className = "notification-time";
        time.textContent = formatNotificationDate(item.createdAt);

        content.appendChild(message);
        content.appendChild(time);
        link.appendChild(icon);
        link.appendChild(content);
        wrapper.appendChild(link);

        if (!item.isRead) {
            var dot = document.createElement("span");
            dot.className = "notification-dot";
            wrapper.appendChild(dot);
        }

        return wrapper;
    }

    function renderNotifications(items) {
        if (!notificationState.list) {
            return;
        }

        notificationState.list.textContent = "";

        if (!items || !items.length) {
            var empty = document.createElement("p");
            empty.className = "notification-empty mb-0";
            empty.textContent = "Aucune notification.";
            notificationState.list.appendChild(empty);
            return;
        }

        items.forEach(function (item) {
            notificationState.list.appendChild(buildNotificationItem(item));
        });
    }

    function prependNotification(item) {
        if (!notificationState.list) {
            return;
        }

        var empty = notificationState.list.querySelector(".notification-empty");
        if (empty) {
            notificationState.list.textContent = "";
        }

        notificationState.list.insertBefore(
            buildNotificationItem(item),
            notificationState.list.firstChild
        );

        while (notificationState.list.children.length > 8) {
            notificationState.list.removeChild(notificationState.list.lastChild);
        }
    }

    function showNotificationToast(item) {
        var container = document.getElementById("notificationToasts");
        if (!container || typeof window.bootstrap === "undefined") {
            return;
        }

        var toastElement = document.createElement("div");
        toastElement.className = "toast align-items-center text-bg-dark border-0";
        toastElement.setAttribute("role", "alert");
        toastElement.setAttribute("aria-live", "assertive");
        toastElement.setAttribute("aria-atomic", "true");

        var flex = document.createElement("div");
        flex.className = "d-flex";

        var body = document.createElement("div");
        body.className = "toast-body";

        var title = document.createElement("div");
        title.className = "fw-semibold small";
        title.textContent = "Nouvelle notification";

        var message = document.createElement("div");
        message.className = "small mt-1";
        message.textContent = item.message || "";

        body.appendChild(title);
        body.appendChild(message);

        if (isInternalLink(item.link)) {
            var open = document.createElement("a");
            open.className = "btn btn-sm btn-light mt-2";
            open.href = item.link;
            open.textContent = "Ouvrir";
            open.addEventListener("click", function (event) {
                event.preventDefault();
                markNotificationRead(item.id).then(function () {
                    window.location.assign(item.link);
                });
            });
            body.appendChild(open);
        }

        var close = document.createElement("button");
        close.type = "button";
        close.className = "btn-close btn-close-white me-2 m-auto";
        close.setAttribute("data-bs-dismiss", "toast");
        close.setAttribute("aria-label", "Fermer");

        flex.appendChild(body);
        flex.appendChild(close);
        toastElement.appendChild(flex);
        container.appendChild(toastElement);

        var toast = new window.bootstrap.Toast(toastElement, { delay: 7000 });
        toastElement.addEventListener("hidden.bs.toast", function () {
            toastElement.remove();
        });
        toast.show();
    }

    function postNotificationAction(url) {
        return fetch(url, {
            method: "POST",
            headers: {
                "RequestVerificationToken": getAntiForgeryToken(),
                "X-Requested-With": "XMLHttpRequest"
            }
        }).then(function (response) {
            if (!response.ok) {
                throw new Error("Notification request failed.");
            }
            return response.json();
        });
    }

    function markNotificationRead(id) {
        if (!id) {
            return Promise.resolve();
        }

        return postNotificationAction("/Notifications/MarkRead/" + encodeURIComponent(id))
            .then(function () {
                var element = notificationState.list
                    ? notificationState.list.querySelector('[data-notification-id="' + id + '"]')
                    : null;

                if (element) {
                    element.classList.remove("unread");
                    var dot = element.querySelector(".notification-dot");
                    if (dot) {
                        dot.remove();
                    }
                    var icon = element.querySelector(".bi");
                    if (icon) {
                        icon.className = "bi bi-envelope-open";
                    }
                }

                if (notificationState.unreadCount > 0) {
                    setUnreadBadge(notificationState.unreadCount - 1);
                }
            })
            .catch(function () {
                // Keep navigation working even if the read-state update fails.
            });
    }

    function loadRecentNotifications() {
        if (!window.fetch) {
            return Promise.resolve();
        }

        return fetch("/Notifications/Recent", {
            headers: { "X-Requested-With": "XMLHttpRequest" }
        })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Could not load notifications.");
                }
                return response.json();
            })
            .then(function (payload) {
                setUnreadBadge(payload.unreadCount || 0);
                renderNotifications(payload.notifications || []);
            })
            .catch(function () {
                if (notificationState.list) {
                    notificationState.list.textContent = "";
                    var error = document.createElement("p");
                    error.className = "notification-empty mb-0";
                    error.textContent = "Notifications indisponibles.";
                    notificationState.list.appendChild(error);
                }
            });
    }

    function initNotifications() {
        var bell = document.getElementById("notificationBell");
        var badge = document.getElementById("notificationBadge");
        var list = document.getElementById("notificationList");
        var markAll = document.getElementById("markAllRead");

        if (!bell || !badge || !list) {
            return;
        }

        notificationState.badge = badge;
        notificationState.list = list;

        bell.addEventListener("show.bs.dropdown", loadRecentNotifications);

        if (markAll) {
            markAll.addEventListener("click", function () {
                postNotificationAction("/Notifications/MarkAllRead")
                    .then(function () {
                        setUnreadBadge(0);
                        return loadRecentNotifications();
                    })
                    .catch(function () {
                        // Badge/list stay unchanged if the server rejects the request.
                    });
            });
        }

        if (window.signalR && window.signalR.HubConnectionBuilder) {
            var connection = new window.signalR.HubConnectionBuilder()
                .withUrl("/notificationHub")
                .withAutomaticReconnect()
                .build();

            connection.on("ReceiveNotification", function (item) {
                if (!item) {
                    return;
                }

                if (!item.isRead) {
                    setUnreadBadge(notificationState.unreadCount + 1);
                }

                prependNotification(item);
                showNotificationToast(item);
            });

            connection.start().catch(function () {
                // Recent notifications are still available through the GET endpoint.
            });

            notificationState.connection = connection;
        }

        loadRecentNotifications();
    }

    // ---------- Bootstrap ----------

    function init() {
        initBootSkeleton();
        initReveal();
        initSidebar();
        initFlashMessages();
        initConfirmations();
        initSubmitFeedback();
        initAuthParticles();
        initPasswordToggles();
        initButtonRipples();
        initNotifications();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
