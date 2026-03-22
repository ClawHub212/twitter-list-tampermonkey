// ==UserScript==
// @name         X.com — Add to List Button
// @namespace    https://github.com/clawhq/x-add-to-list
// @version      1.0.0
// @description  Adds an "Add to List" button next to the Follow button on X.com profile pages. Click to see your lists and quickly add or remove the profile from any list.
// @author       ClawHQ
// @match        https://x.com/*
// @match        https://twitter.com/*
// @icon         https://abs.twimg.com/favicons/twitter.3.ico
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        window.onurlchange
// @run-at       document-idle
// @connect      x.com
// @connect      twitter.com
// ==/UserScript==

(function () {
    'use strict';

    /* ───────────────────────────────────────────────────────────────────
     *  CONSTANTS
     * ─────────────────────────────────────────────────────────────────── */
    const BEARER_TOKEN = 'AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA';
    const GRAPHQL_BASE = 'https://x.com/i/api/graphql';

    // QueryIds from the documented internal API — these occasionally rotate
    const QUERY_IDS = {
        UserByScreenName: 'Ats5GnHiQxT-Nnzw09raMw',   // GET  – resolves @handle → userId
        ListOwnerships:   'lI8FYYGMOu4wXmZXAMhCHQ',   // GET  – lists owned by viewer (+ membership via isListMemberTargetUserId)
        ListAddMember:    'nAi8BAjn1xQOyCH0hWZpPA',   // POST – add user to list
        ListRemoveMember: 'pGMiwtWRMx08r4XCYxai4Q',   // POST – remove user from list
    };

    const LIST_FEATURES = {
        profile_label_improvements_pcf_label_in_post_enabled: true,
        responsive_web_profile_redirect_enabled: false,
        rweb_tipjar_consumption_enabled: false,
        verified_phone_label_enabled: false,
        responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
        responsive_web_graphql_timeline_navigation_enabled: true,
    };

    const USER_FEATURES = {
        hidden_profile_subscriptions_enabled: true,
        profile_label_improvements_pcf_label_in_post_enabled: true,
        responsive_web_profile_redirect_enabled: false,
        rweb_tipjar_consumption_enabled: false,
        verified_phone_label_enabled: false,
        subscriptions_verification_info_is_identity_verified_enabled: true,
        subscriptions_verification_info_verified_since_enabled: true,
        highlights_tweets_tab_ui_enabled: true,
        responsive_web_twitter_article_notes_tab_enabled: true,
        subscriptions_feature_can_gift_premium: true,
        creator_subscriptions_tweet_preview_api_enabled: true,
        responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
        responsive_web_graphql_timeline_navigation_enabled: true,
    };

    const TIMELINE_FEATURES = {
        rweb_video_screen_enabled: false,
        profile_label_improvements_pcf_label_in_post_enabled: true,
        responsive_web_profile_redirect_enabled: false,
        rweb_tipjar_consumption_enabled: false,
        verified_phone_label_enabled: false,
        creator_subscriptions_tweet_preview_api_enabled: true,
        responsive_web_graphql_timeline_navigation_enabled: true,
        responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
        premium_content_api_read_enabled: false,
        communities_web_enable_tweet_community_results_fetch: true,
        c9s_tweet_anatomy_moderator_badge_enabled: true,
        responsive_web_grok_analyze_button_fetch_trends_enabled: false,
        responsive_web_grok_analyze_post_followups_enabled: false,
        responsive_web_jetfuel_frame: true,
        responsive_web_grok_share_attachment_enabled: true,
        responsive_web_grok_annotations_enabled: true,
        articles_preview_enabled: true,
        responsive_web_edit_tweet_api_enabled: true,
        graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
        view_counts_everywhere_api_enabled: true,
        longform_notetweets_consumption_enabled: true,
        responsive_web_twitter_article_tweet_consumption_enabled: true,
        tweet_awards_web_tipping_enabled: false,
        content_disclosure_indicator_enabled: true,
        content_disclosure_ai_generated_indicator_enabled: true,
        responsive_web_grok_show_grok_translated_post: false,
        responsive_web_grok_analysis_button_from_backend: true,
        post_ctas_fetch_enabled: false,
        freedom_of_speech_not_reach_fetch_enabled: true,
        standardized_nudges_misinfo: true,
        tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
        longform_notetweets_rich_text_read_enabled: true,
        longform_notetweets_inline_media_enabled: false,
        responsive_web_grok_image_annotation_enabled: true,
        responsive_web_grok_imagine_annotation_enabled: true,
        responsive_web_grok_community_note_auto_translation_is_enabled: false,
        responsive_web_enhance_cards_enabled: false,
    };

    const BUTTON_ID = 'x-atl-btn';
    const MODAL_ID  = 'x-atl-modal';

    /* ───────────────────────────────────────────────────────────────────
     *  STYLES
     * ─────────────────────────────────────────────────────────────────── */
    GM_addStyle(`
        /* ── "Add to List" floating action button ── */
        #${BUTTON_ID} {
            position: fixed;
            bottom: 24px;
            right: 24px;
            z-index: 99999;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            height: 48px;
            padding: 0 20px;
            border-radius: 9999px;
            border: none;
            background: #7856FF;
            color: #fff;
            font-family: "TwitterChirp", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            font-weight: 700;
            font-size: 15px;
            line-height: 1;
            cursor: pointer;
            white-space: nowrap;
            box-sizing: border-box;
            box-shadow: 0 4px 20px rgba(120, 86, 255, 0.45);
            transition: background-color 0.2s, transform 0.2s, box-shadow 0.2s, opacity 0.2s;
            opacity: 1;
            pointer-events: auto;
        }
        #${BUTTON_ID}.atl-btn-hidden {
            opacity: 0;
            pointer-events: none;
            transform: translateY(12px);
        }
        #${BUTTON_ID}:hover {
            background: #9178FF;
            box-shadow: 0 6px 28px rgba(120, 86, 255, 0.6);
            transform: translateY(-2px);
        }
        #${BUTTON_ID}:active {
            transform: translateY(0);
        }
        #${BUTTON_ID} svg {
            fill: currentColor;
            width: 18px;
            height: 18px;
            flex-shrink: 0;
        }

        /* ── Modal overlay ── */
        #${MODAL_ID} {
            position: fixed;
            inset: 0;
            z-index: 100000;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(91, 112, 131, 0.4);
            backdrop-filter: blur(4px);
            animation: atlFadeIn 0.18s ease-out;
        }
        @keyframes atlFadeIn { from { opacity: 0; } to { opacity: 1; } }

        /* ── Modal card ── */
        .atl-card {
            background: #16181c;
            border-radius: 16px;
            width: 380px;
            max-height: 520px;
            display: flex;
            flex-direction: column;
            box-shadow: 0 0 30px rgba(0,0,0,.6);
            overflow: hidden;
            animation: atlSlideUp 0.22s cubic-bezier(.4,.0,.2,1);
            font-family: "TwitterChirp", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        @keyframes atlSlideUp { from { transform: translateY(24px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

        /* ── Header ── */
        .atl-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            border-bottom: 1px solid rgb(47, 51, 54);
        }
        .atl-header h2 {
            margin: 0;
            font-size: 20px;
            font-weight: 700;
            color: rgb(231, 233, 234);
        }
        .atl-close {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 36px;
            height: 36px;
            border-radius: 9999px;
            background: transparent;
            border: none;
            color: rgb(231, 233, 234);
            cursor: pointer;
            transition: background-color 0.2s;
        }
        .atl-close:hover { background: rgba(239, 243, 244, 0.1); }
        .atl-close svg { width: 20px; height: 20px; fill: currentColor; }

        /* ── Search ── */
        .atl-search-wrapper {
            padding: 10px 16px;
            border-bottom: 1px solid rgb(47, 51, 54);
        }
        .atl-search {
            width: 100%;
            padding: 10px 14px;
            border-radius: 9999px;
            border: 1px solid rgb(47, 51, 54);
            background: transparent;
            color: rgb(231, 233, 234);
            font-size: 15px;
            outline: none;
            font-family: inherit;
            box-sizing: border-box;
            transition: border-color 0.2s;
        }
        .atl-search::placeholder { color: rgb(113, 118, 123); }
        .atl-search:focus { border-color: rgb(29, 155, 240); }

        /* ── List items container ── */
        .atl-list {
            flex: 1;
            overflow-y: auto;
            padding: 4px 0;
        }
        .atl-list::-webkit-scrollbar { width: 4px; }
        .atl-list::-webkit-scrollbar-thumb { background: rgb(62, 65, 68); border-radius: 4px; }
        .atl-list::-webkit-scrollbar-track { background: transparent; }

        /* ── Single list row ── */
        .atl-row {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            cursor: pointer;
            transition: background-color 0.15s;
            user-select: none;
        }
        .atl-row:hover { background: rgba(239, 243, 244, 0.05); }

        .atl-row-checkbox {
            flex-shrink: 0;
            width: 22px;
            height: 22px;
            border-radius: 4px;
            border: 2px solid rgb(113, 118, 123);
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.15s;
        }
        .atl-row-checkbox.checked {
            background: rgb(29, 155, 240);
            border-color: rgb(29, 155, 240);
        }
        .atl-row-checkbox svg {
            width: 14px;
            height: 14px;
            fill: #fff;
            opacity: 0;
            transition: opacity 0.15s;
        }
        .atl-row-checkbox.checked svg { opacity: 1; }

        .atl-row-info {
            flex: 1;
            min-width: 0;
        }
        .atl-row-name {
            font-size: 15px;
            font-weight: 700;
            color: rgb(231, 233, 234);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .atl-row-meta {
            font-size: 13px;
            color: rgb(113, 118, 123);
            margin-top: 2px;
        }

        .atl-row-spinner {
            flex-shrink: 0;
            width: 18px;
            height: 18px;
            border: 2px solid rgba(29, 155, 240, 0.3);
            border-top-color: rgb(29, 155, 240);
            border-radius: 50%;
            animation: atlSpin 0.6s linear infinite;
        }
        @keyframes atlSpin { to { transform: rotate(360deg); } }

        /* ── Status messages ── */
        .atl-status {
            padding: 32px 16px;
            text-align: center;
            color: rgb(113, 118, 123);
            font-size: 15px;
        }
        .atl-status.error { color: rgb(244, 33, 46); }

        /* ── Notification toast ── */
        .atl-toast {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 100001;
            background: rgb(29, 155, 240);
            color: #fff;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 15px;
            font-weight: 600;
            font-family: "TwitterChirp", -apple-system, sans-serif;
            box-shadow: 0 4px 20px rgba(0,0,0,.4);
            animation: atlToastIn 0.25s ease-out;
            pointer-events: none;
        }
        .atl-toast.error { background: rgb(244, 33, 46); }
        @keyframes atlToastIn { from { opacity: 0; transform: translateX(-50%) translateY(12px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
    `);

    /* ───────────────────────────────────────────────────────────────────
     *  HELPERS
     * ─────────────────────────────────────────────────────────────────── */
    /** Read the `ct0` cookie used as the CSRF token */
    function getCsrfToken() {
        const m = document.cookie.match(/(?:^|;\s*)ct0=([^;]+)/);
        return m ? m[1] : null;
    }

    /** Extract screen name from current URL (returns null if not a profile page) */
    function getScreenNameFromUrl() {
        const path = window.location.pathname;
        // Profile pages are /<screen_name> or /<screen_name>/...
        // Exclude known non-profile paths
        const reserved = new Set([
            'home', 'explore', 'search', 'notifications', 'messages',
            'i', 'settings', 'compose', 'lists', 'bookmarks', 'communities',
            'premium', 'jobs', 'tos', 'privacy',
        ]);
        const match = path.match(/^\/([A-Za-z0-9_]{1,15})(?:\/.*)?$/);
        if (!match) return null;
        const name = match[1].toLowerCase();
        if (reserved.has(name)) return null;
        return match[1];
    }

    /** Generic fetch wrapper for X / Twitter internal GraphQL API */
    function gql(queryName, queryId, method, variables, features) {
        return new Promise((resolve, reject) => {
            const csrf = getCsrfToken();
            if (!csrf) return reject(new Error('Not authenticated – CSRF token missing'));

            const headers = {
                authorization: `Bearer ${BEARER_TOKEN}`,
                'x-csrf-token': csrf,
                'x-twitter-active-user': 'yes',
                'x-twitter-auth-type': 'OAuth2Session',
                'content-type': 'application/json',
            };

            let url, body;
            if (method === 'GET') {
                const params = new URLSearchParams({
                    variables: JSON.stringify(variables),
                    features: JSON.stringify(features),
                });
                url = `${GRAPHQL_BASE}/${queryId}/${queryName}?${params}`;
                body = undefined;
            } else {
                url = `${GRAPHQL_BASE}/${queryId}/${queryName}`;
                body = JSON.stringify({ variables, features });
            }

            GM_xmlhttpRequest({
                method,
                url,
                headers,
                data: body,
                responseType: 'json',
                onload(res) {
                    if (res.status >= 200 && res.status < 300) {
                        resolve(res.response ?? JSON.parse(res.responseText));
                    } else {
                        reject(new Error(`HTTP ${res.status}: ${res.responseText?.slice(0, 200)}`));
                    }
                },
                onerror(err) { reject(err); },
                ontimeout()  { reject(new Error('Request timed out')); },
            });
        });
    }

    /* ───────────────────────────────────────────────────────────────────
     *  API WRAPPERS
     * ─────────────────────────────────────────────────────────────────── */
    async function fetchUserIdByScreenName(screenName) {
        const data = await gql('UsersByScreenNames', QUERY_IDS.UserByScreenName, 'GET', {
            screen_names: [screenName],
        }, USER_FEATURES);
        const result = data?.data?.users_by_screen_names_all;
        if (result && result.length > 0) {
            return result[0]?.result?.rest_id;
        }
        // Fallback: try to grab from the React state already embedded on the page
        return null;
    }

    async function fetchOwnedLists(targetUserId) {
        let allLists = [];
        let cursor = null;
        // Paginate until we have all lists
        while (true) {
            const vars = {
                userId: await getViewerId(),
                isListMemberTargetUserId: targetUserId,
                count: 100,
            };
            if (cursor) vars.cursor = cursor;
            const data = await gql('ListOwnerships', QUERY_IDS.ListOwnerships, 'GET', vars, TIMELINE_FEATURES);
            const timeline = data?.data?.user?.result?.timeline?.timeline;
            if (!timeline) break;

            for (const inst of (timeline.instructions ?? [])) {
                const entries = inst.entries ?? inst.moduleItems ?? [];
                for (const entry of entries) {
                    const listResult = entry?.content?.itemContent?.list ?? entry?.item?.itemContent?.list;
                    if (listResult) {
                        allLists.push({
                            id:          listResult.id_str ?? listResult.id,
                            name:        listResult.name,
                            memberCount: listResult.member_count ?? 0,
                            isPrivate:   listResult.mode === 'Private',
                            isMember:    !!listResult.is_member,
                        });
                    }
                }
                // Check for cursor to continue pagination
                if (inst.type === 'TimelineAddEntries') {
                    for (const entry of (inst.entries ?? [])) {
                        if (entry?.content?.cursorType === 'Bottom') {
                            cursor = entry.content.value;
                        }
                    }
                }
            }
            // If no cursor found for next page, we're done
            if (!cursor) break;
            cursor = null; // reset so we don't loop forever if something is odd
            break; // for now just fetch first page — usually < 100 lists
        }
        return allLists;
    }

    async function addToList(listId, userId) {
        return gql('ListAddMember', QUERY_IDS.ListAddMember, 'POST', { listId, userId }, LIST_FEATURES);
    }

    async function removeFromList(listId, userId) {
        return gql('ListRemoveMember', QUERY_IDS.ListRemoveMember, 'POST', { listId, userId }, LIST_FEATURES);
    }

    /** Cache the viewer (logged-in user) id so we only resolve it once */
    let _viewerId = null;
    async function getViewerId() {
        if (_viewerId) return _viewerId;
        // Attempt to pull from the __INITIAL_STATE__ or cookie
        try {
            const m = document.cookie.match(/(?:^|;\s*)twid=u%3D(\d+)/);
            if (m) { _viewerId = m[1]; return _viewerId; }
        } catch { /* ignore */ }
        return _viewerId;
    }

    /** Extract the profile user's ID from the Follow button data-testid (e.g. "44196397-follow" → "44196397") */
    function getUserIdFromFollowButton() {
        const btn = document.querySelector('[data-testid$="-follow"]') ?? document.querySelector('[data-testid$="-unfollow"]');
        if (!btn) return null;
        const testId = btn.getAttribute('data-testid');
        const match = testId?.match(/^(\d+)-(?:un)?follow$/);
        return match ? match[1] : null;
    }

    /* ───────────────────────────────────────────────────────────────────
     *  TOAST NOTIFICATION
     * ─────────────────────────────────────────────────────────────────── */
    function showToast(message, isError = false) {
        const existing = document.querySelector('.atl-toast');
        if (existing) existing.remove();
        const el = document.createElement('div');
        el.className = `atl-toast${isError ? ' error' : ''}`;
        el.textContent = message;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3000);
    }

    /* ───────────────────────────────────────────────────────────────────
     *  MODAL UI
     * ─────────────────────────────────────────────────────────────────── */
    function closeModal() {
        const m = document.getElementById(MODAL_ID);
        if (m) m.remove();
    }

    async function openModal(screenName) {
        closeModal(); // singleton

        const overlay = document.createElement('div');
        overlay.id = MODAL_ID;
        overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeModal(); });

        const card = document.createElement('div');
        card.className = 'atl-card';

        // ── Header
        const header = document.createElement('div');
        header.className = 'atl-header';
        const title = document.createElement('h2');
        title.textContent = `Add @${screenName} to…`;
        const closeBtn = document.createElement('button');
        closeBtn.className = 'atl-close';
        closeBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M10.59 12L4.54 5.96l1.42-1.42L12 10.59l6.04-6.05 1.42 1.42L13.41 12l6.05 6.04-1.42 1.42L12 13.41l-6.04 6.05-1.42-1.42L10.59 12z"/></svg>`;
        closeBtn.onclick = closeModal;
        header.append(title, closeBtn);

        // ── Search
        const searchWrapper = document.createElement('div');
        searchWrapper.className = 'atl-search-wrapper';
        const searchInput = document.createElement('input');
        searchInput.className = 'atl-search';
        searchInput.placeholder = 'Search your lists…';
        searchInput.type = 'text';
        searchWrapper.appendChild(searchInput);

        // ── List container
        const listContainer = document.createElement('div');
        listContainer.className = 'atl-list';

        card.append(header, searchWrapper, listContainer);
        overlay.appendChild(card);
        document.body.appendChild(overlay);

        // ── loading status
        listContainer.innerHTML = `<div class="atl-status">Loading your lists…</div>`;

        // ── Key handler for Escape
        const onKey = (e) => { if (e.key === 'Escape') { closeModal(); document.removeEventListener('keydown', onKey); } };
        document.addEventListener('keydown', onKey);

        try {
            // Resolve user id for the viewed profile
            // Fast path: extract from the Follow button data-testid (e.g. "44196397-follow")
            let userId = getUserIdFromFollowButton();
            if (!userId) {
                // Try GraphQL API
                userId = await fetchUserIdByScreenName(screenName);
            }
            if (!userId) {
                // Fallback: v1.1 REST API
                try {
                    const resp = await fetch(`https://x.com/i/api/1.1/users/show.json?screen_name=${screenName}`, {
                        headers: {
                            authorization: `Bearer ${BEARER_TOKEN}`,
                            'x-csrf-token': getCsrfToken(),
                            'x-twitter-active-user': 'yes',
                            'x-twitter-auth-type': 'OAuth2Session',
                        }
                    });
                    const user = await resp.json();
                    userId = user.id_str;
                } catch { /* ignore */ }
            }
            if (!userId) {
                listContainer.innerHTML = `<div class="atl-status error">Could not resolve user ID for @${screenName}</div>`;
                return;
            }

            // Fetch the viewer's owned lists (with membership info for this user)
            const lists = await fetchOwnedLists(userId);
            if (!lists || lists.length === 0) {
                listContainer.innerHTML = `<div class="atl-status">You don't own any lists yet.<br>Create one on X.com first.</div>`;
                return;
            }

            // Sort alphabetically by name (case-insensitive)
            lists.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));

            // Build membership map from the inline is_member data
            const membershipMap = {};
            for (const list of lists) {
                membershipMap[list.id] = list.isMember;
            }

            // Render list
            function renderRows(filter = '') {
                listContainer.innerHTML = '';
                const filtered = lists.filter(l => l.name.toLowerCase().includes(filter.toLowerCase()));
                if (filtered.length === 0) {
                    listContainer.innerHTML = `<div class="atl-status">No lists matching "${filter}"</div>`;
                    return;
                }
                for (const list of filtered) {
                    const row = document.createElement('div');
                    row.className = 'atl-row';

                    const checkbox = document.createElement('div');
                    checkbox.className = `atl-row-checkbox${membershipMap[list.id] ? ' checked' : ''}`;
                    checkbox.innerHTML = `<svg viewBox="0 0 24 24"><path d="M9.64 18.952l-5.55-4.861 1.317-1.504 3.951 3.459 8.459-10.948L19.4 6.32 9.64 18.952z"/></svg>`;

                    const info = document.createElement('div');
                    info.className = 'atl-row-info';
                    const nameEl = document.createElement('div');
                    nameEl.className = 'atl-row-name';
                    nameEl.textContent = list.name;
                    const meta = document.createElement('div');
                    meta.className = 'atl-row-meta';
                    meta.textContent = `${list.memberCount} member${list.memberCount !== 1 ? 's' : ''}${list.isPrivate ? ' · Private' : ''}`;
                    info.append(nameEl, meta);

                    row.append(checkbox, info);

                    let busy = false;
                    row.addEventListener('click', async () => {
                        if (busy) return;
                        busy = true;
                        // Show spinner
                        const spinner = document.createElement('div');
                        spinner.className = 'atl-row-spinner';
                        row.appendChild(spinner);

                        try {
                            if (membershipMap[list.id]) {
                                await removeFromList(list.id, userId);
                                membershipMap[list.id] = false;
                                checkbox.classList.remove('checked');
                                list.memberCount = Math.max(0, list.memberCount - 1);
                                showToast(`Removed @${screenName} from "${list.name}"`);
                            } else {
                                await addToList(list.id, userId);
                                membershipMap[list.id] = true;
                                checkbox.classList.add('checked');
                                list.memberCount += 1;
                                showToast(`Added @${screenName} to "${list.name}"`);
                            }
                            meta.textContent = `${list.memberCount} member${list.memberCount !== 1 ? 's' : ''}${list.isPrivate ? ' · Private' : ''}`;
                        } catch (err) {
                            console.error('[Add to List]', err);
                            showToast(`Failed: ${err.message}`, true);
                        } finally {
                            spinner.remove();
                            busy = false;
                        }
                    });

                    listContainer.appendChild(row);
                }
            }

            renderRows();
            searchInput.addEventListener('input', () => renderRows(searchInput.value));
            searchInput.focus();
        } catch (err) {
            console.error('[Add to List]', err);
            listContainer.innerHTML = `<div class="atl-status error">${err.message}</div>`;
        }
    }

    /* ───────────────────────────────────────────────────────────────────
     *  BUTTON INJECTION
     * ─────────────────────────────────────────────────────────────────── */
    function injectButton() {
        const screenName = getScreenNameFromUrl();

        // Create the button once and keep it in the DOM permanently
        let btn = document.getElementById(BUTTON_ID);
        if (!btn) {
            btn = document.createElement('button');
            btn.id = BUTTON_ID;
            btn.className = 'atl-btn-hidden'; // start hidden
            btn.innerHTML = `
                <svg viewBox="0 0 24 24">
                  <path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z"/>
                  <line x1="9" y1="10" x2="15" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  <line x1="12" y1="7" x2="12" y2="13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                Add to List`;
            document.body.appendChild(btn);
        }

        if (!screenName) {
            // Not a profile page — hide the button
            btn.classList.add('atl-btn-hidden');
            return;
        }

        // On a profile page — update click handler and show
        btn.onclick = (e) => {
            e.stopPropagation();
            openModal(screenName);
        };
        btn.classList.remove('atl-btn-hidden');
    }

    /** Inject (or show/hide) the floating button; retry briefly for SPA loads */
    function scheduleInjection() {
        // Always call injectButton immediately — it handles show/hide logic
        injectButton();

        // Retry a few times to handle SPA navigation where DOM isn't ready yet
        let attempts = 0;
        const tid = setInterval(() => {
            injectButton();
            if (++attempts >= 20) clearInterval(tid);
        }, 500);
    }

    /* ───────────────────────────────────────────────────────────────────
     *  LIFECYCLE — SPA-AWARE NAVIGATION
     * ─────────────────────────────────────────────────────────────────── */
    // Initial injection
    scheduleInjection();

    // Re-inject on SPA navigation
    if (window.onurlchange !== undefined) {
        window.addEventListener('urlchange', () => {
            closeModal();
            // Small delay to let the new page render
            setTimeout(scheduleInjection, 800);
        });
    }

    // Fallback: MutationObserver on the <main> element
    const mainObserver = new MutationObserver(() => {
        if (getScreenNameFromUrl() && !document.getElementById(BUTTON_ID)) {
            injectButton();
        }
    });
    const startObserving = () => {
        const main = document.querySelector('main') ?? document.body;
        mainObserver.observe(main, { childList: true, subtree: true });
    };
    startObserving();

    console.log('[X Add-to-List] Userscript loaded ✓');
})();
