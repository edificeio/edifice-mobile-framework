import { Platform } from 'react-native';

import RNFS from 'react-native-fs';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import { getScaleFontSize, getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { H5P_BLOCK_SELECTOR } from '~/framework/components/media/h5p-viewer/util';
import { TextSizeStyle } from '~/framework/components/text';
import { getSession } from '~/framework/modules/auth/redux/reducer';

import { ui } from './const';

const base64Type = {
  FONT: 'fonts',
  IMAGE: 'images',
};

const isIOS = Platform.OS === 'ios';
const pfUrl = getSession()?.platform?.url || '';
const playIconSize = getScaleWidth(40);
const thumbnailSize = Platform.OS === 'ios' ? `${UI_SIZES.standardScreen.width}x0` : '2600x0';

let audioIcon = '';
let attachmentIcon = '';
let playIcon = '';
let fontFaces = '';
let imagePlaceholder = '';

async function loadBase64File(fileName, type) {
  let base64String = '';
  if (Platform.OS === 'android') base64String = await RNFS.readFileAssets(`${type}/${fileName}`, 'base64');
  else base64String = await RNFS.readFile(`${RNFS.MainBundlePath}/${fileName}`, 'base64');
  return base64String;
}

async function loadFont(fontInfo) {
  const { bold, fontFamily, fontFile, italic, sizeAdjust } = fontInfo;
  try {
    const base64Font = await loadBase64File(fontFile, base64Type.FONT);
    fontFaces += `
        @font-face {
          font-family: '${fontFamily}';
          src: url(data:font/woff;base64,${base64Font}) format('woff');
          ${bold ? 'font-weight: 700;' : ''}
          ${italic ? 'font-style: italic;' : ''}
          ${sizeAdjust ? `size-adjust: ${sizeAdjust};` : ''}
        }
    `;
  } catch (error) {
    console.error(`Error loading ${fontFamily} font from ${fontFile}`, error);
  }
}

async function loadIcon(iconFile) {
  try {
    const base64Icon = await loadBase64File(iconFile, base64Type.IMAGE);
    return `data:image/svg+xml;base64,${base64Icon}`;
  } catch (error) {
    console.error(`Error loading pic`, error);
    return null;
  }
}

async function initEditor() {
  const fontItems = [
    // OpenDyslexic
    { fontFamily: 'OpenDyslexic', fontFile: 'opendyslexic_regular.woff' },
    { bold: true, fontFamily: 'OpenDyslexic', fontFile: 'opendyslexic_bold.woff' },
    { bold: true, fontFamily: 'OpenDyslexic', fontFile: 'opendyslexic_bolditalic.woff', italic: true },
    { fontFamily: 'OpenDyslexic', fontFile: 'opendyslexic_italic.woff', italic: true },
    //Lora
    { fontFamily: 'Lora', fontFile: 'lora_regular.woff' },
    { bold: true, fontFamily: 'Lora', fontFile: 'lora_bold.woff' },
    { bold: true, fontFamily: 'Lora', fontFile: 'lora_bolditalic.woff', italic: true },
    { fontFamily: 'Lora', fontFile: 'lora_italic.woff', italic: true },
    //IBM Plex Mono
    { fontFamily: 'IBM Plex Mono', fontFile: 'ibmplexmono_regular.woff' },
    { bold: true, fontFamily: 'IBM Plex Mono', fontFile: 'ibmplexmono_bold.woff' },
    { bold: true, fontFamily: 'IBM Plex Mono', fontFile: 'ibmplexmono_bolditalic.woff', italic: true },
    { fontFamily: 'IBM Plex Mono', fontFile: 'ibmplexmono_italic.woff', italic: true },
    //Arimo
    { fontFamily: 'Arimo', fontFile: 'arimo_regular.woff' },
    { bold: true, fontFamily: 'Arimo', fontFile: 'arimo_bold.woff' },
    { bold: true, fontFamily: 'Arimo', fontFile: 'arimo_bolditalic.woff', italic: true },
    { fontFamily: 'Arimo', fontFile: 'arimo_italic.woff', italic: true },
    //Urbanist
    { bold: true, fontFamily: 'Urbanist', fontFile: 'urbanist_bold.woff' },
    { bold: true, fontFamily: 'Urbanist', fontFile: 'urbanist_bolditalic.woff', italic: true },
    //Ecriture A
    { fontFamily: 'Ecriture A', fontFile: 'ecriturea_regular.woff', sizeAdjust: '187.5%' },
    { fontFamily: 'Ecriture A', fontFile: 'ecriturea_italic.woff', italic: true, sizeAdjust: '187.5%' },
    //Marelle
    { fontFamily: 'Marelle', fontFile: 'marelle_regular.woff' },
  ];
  await Promise.all(fontItems.map(loadFont));
  attachmentIcon = await loadIcon('attachment.svg');
  audioIcon = await loadIcon('audio.svg');
  playIcon = await loadIcon('play.svg');
  imagePlaceholder = await loadIcon('image-not-found.svg');
}

function createHTML(options = {}) {
  const {
    autoCapitalize = 'off',
    autoCorrect = false,
    defaultParagraphSeparator = 'div',
    enterKeyHint = '',
    firstFocusEnd = true,
    initialFocus = false,
    inputListener = false,
    keyDownListener = false,
    keyUpListener = false,
    pasteAsPlainText = false,
    // When first gaining focus, the cursor moves to the end of the text
    pasteListener = false,
    styleWithCSS = false,
    useComposition = true,
    // Enable/Disable composition
    useContainer = true,
  } = options;

  const placeholderColor = theme.palette.grey.graphite;

  return `
<!DOCTYPE html>
<html>
<head>
    <title>RN Rich Text Editor</title>
    <meta name="viewport" content="user-scalable=1.0,initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0">
    <style>
        ${fontFaces}
        * {outline: 0px solid transparent;-webkit-tap-highlight-color: rgba(0,0,0,0);-webkit-touch-callout: none;box-sizing: border-box;}
        html, body { margin: 0; padding: 0;font-family: Arimo; font-size:1em; height: 100%;}
        body { overflow-y: hidden; -webkit-overflow-scrolling: touch;background-color: ${theme.palette.grey.white};}
        .content {font-family: Arimo;color: ${theme.palette.grey.black}; width: 100%;${
          !useContainer ? 'height:100%;' : ''
        }-webkit-overflow-scrolling: touch;padding-left: 0;padding-right: 0;}
 .pell { height: 100%;} .pell-content { outline: 0; overflow-y: auto;padding: 0;height: 100%; font-size: 16px; line-height: 24px; overflow-x: hidden; max-width: 100%;}
        [placeholder]:empty:before { content: attr(placeholder); color: ${placeholderColor}; font-style: italic}
        [placeholder]:empty:focus:before { content: attr(placeholder);color: ${placeholderColor};display:block;}
        .x-todo li {list-style:none;}
        .x-todo-box {position: relative; left: -24px;}
        .x-todo-box input{position: absolute;}
        pre{padding: 10px 5px 10px 10px;margin: 15px 0;display: block;line-height: 18px;background: #F0F0F0;border-radius: 6px;font-size: 13px; font-family: 'monaco', 'Consolas', "Liberation Mono", Courier, monospace; word-break: break-all; word-wrap: break-word;overflow-x: auto;}
        pre code {display: block;font-size: inherit;white-space: pre-wrap;color: inherit;}

        h1 {font-size: ${TextSizeStyle.Huge.fontSize}px; line-height: ${TextSizeStyle.Huge.lineHeight}px;}
        h2 {font-size: ${TextSizeStyle.Bigger.fontSize}px; line-height: ${TextSizeStyle.Bigger.lineHeight}px;}
        h1, h2, a {color: ${theme.palette.accent.regular}}
        strong, b {font-weight: 700;}
        em {font-style: italic;}
        .download-attachments, .attachments {background-color: ${theme.palette.grey.fog}; padding: ${UI_SIZES.spacing.small}px; border-radius: ${UI_SIZES.radius.newCard}px; border: ${UI_SIZES.elements.border.thin}px solid ${theme.palette.grey.pearl};}
        .download-attachments h2, .download-attachments a, .attachments a {color: ${theme.palette.grey.black}; text-decoration: none;}
        .download-attachments h2 {margin: 0 0 ${UI_SIZES.spacing.small}px 0; font-size: ${getScaleFontSize(12)}px; line-height: ${getScaleFontSize(20)}px}
        .attachments {display: flex; flex-direction: column;}
        .attachments::before {content: '${I18n.get('attachment-attachments')}'; margin-bottom: ${UI_SIZES.spacing.small}px; font-size: ${getScaleFontSize(12)}px; font-weight: 700;}
        .attachments a { padding: ${UI_SIZES.spacing.minor}px ${UI_SIZES.spacing.small}px; border:  ${UI_SIZES.elements.border.thin}px solid ${theme.palette.grey.pearl}; border-radius: ${UI_SIZES.radius.mediumPlus}px; display: flex; align-items: center; align-items: center; margin-bottom: ${UI_SIZES.spacing.small}px; background-color: ${theme.palette.grey.white}; word-break: break-all; position: relative; padding-left: calc(${UI_SIZES.spacing.minor}px + ${UI_SIZES.spacing.small}px + ${UI_SIZES.elements.icon.medium}px);}
        .attachments a:last-child {margin-bottom: 0;}
        .attachments a::before {content: ""; position: absolute; left: ${UI_SIZES.spacing.small}px; background-image: url(${attachmentIcon}); background-size: cover; background-repeat: no-repeat; height: ${UI_SIZES.elements.icon.medium}px; width: ${UI_SIZES.elements.icon.medium}px; margin-right: ${UI_SIZES.spacing.minor}px;}
        .download-attachments .attachments {padding: 0; border: none;}
        .download-attachments .attachments::before {display: none;}
        .audio-wrapper {background-color: ${theme.palette.grey.fog}; padding: ${UI_SIZES.spacing.minor}px ${UI_SIZES.spacing.small}px; border-radius: ${UI_SIZES.spacing.big}px; display: flex; border: ${UI_SIZES.elements.border.thin}px solid ${theme.palette.grey.pearl}; align-items: center; margin: ${UI_SIZES.spacing.minor}px 0;}
        .audio-wrapper::before {content: ""; background-image: url(${audioIcon}); background-size: contain; background-repeat: no-repeat; height: ${getScaleWidth(36)}px; width: ${getScaleWidth(285)}px;}
        .audio-wrapper:active {opacity: 0.7;}
        .audio-wrapper audio {display: none;}
        table {min-width: 100%; max-width: 100%;}
        table, th, td {border: ${UI_SIZES.elements.border.default}px solid ${theme.palette.grey.grey}; border-collapse: collapse;}
        th, td {padding: ${UI_SIZES.spacing._LEGACY_tiny}px ${UI_SIZES.spacing.tiny}px;}
        th {text-align: left; background-color: ${theme.palette.grey.pearl};}
        iframe {border: none; max-width: 100%;}
        .iframe-wrapper {position: relative; overflow: hidden; width: 100%; padding-top: 56.25%;}
        .video-wrapper {position: relative}
        .video-wrapper::before {content: ""; background-image: url(${playIcon}); background-size: ${playIconSize}px ${playIconSize}px; height: ${playIconSize}px; width: ${playIconSize}px; position: absolute; top: 0; left: 0; z-index: 1; top: 50%; left: 50%; transform: translate(-50%, -50%); pointer-events: none;}
        video {border-radius: ${UI_SIZES.radius.small}px;}
        img {max-width: 100vw; max-height: 100vw; height: auto; width: auto; border-radius: ${UI_SIZES.radius.small}px; margin: ${UI_SIZES.spacing.tiny}px auto; display: flex;}
        ul, ol {list-style-position: outside; }
        li p {margin: 0; padding: 0;}
        .conversation-history > div {margin-left: 10px; padding-left: 10px; border-left: 1px ridge #C7C7C7;}
        .pell-content p { margin: 0; }
        .pell-content p:empty::before { content: "\\200B"; }
        ${H5P_BLOCK_SELECTOR} {position: relative; display: block; min-height: ${playIconSize + UI_SIZES.spacing.small * 2}px; margin: ${UI_SIZES.spacing.minor}px 0; padding: ${UI_SIZES.spacing.small}px; padding-left: ${playIconSize + UI_SIZES.spacing.small * 2}px; background-color: ${theme.palette.grey.fog}; border: ${UI_SIZES.elements.border.thin}px solid ${theme.palette.grey.pearl}; border-radius: ${UI_SIZES.radius.newCard}px; -webkit-user-modify: read-only;}
        ${H5P_BLOCK_SELECTOR}::before {content: ""; position: absolute; left: ${UI_SIZES.spacing.small}px; top: 50%; transform: translateY(-50%); background-image: url(${playIcon}); background-size: cover; background-repeat: no-repeat; height: ${playIconSize}px; width: ${playIconSize}px;}
        ${H5P_BLOCK_SELECTOR} a {display: flex; align-items: center; min-height: ${playIconSize}px; font-size: 0; line-height: 0; text-decoration: none; pointer-events: none;}
        ${H5P_BLOCK_SELECTOR} a::before {content: ${JSON.stringify(I18n.get('h5p-activity-title'))}; color: ${theme.palette.grey.black}; font-weight: 700; font-size: ${TextSizeStyle.Medium.fontSize}px; line-height: ${TextSizeStyle.Medium.lineHeight}px;}
        mark[data-color="transparent"] { background-color: transparent; }
    </style>

    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.38/dist/katex.min.css" integrity="sha384-/L6i+LN3dyoaK2jYG5ZLh5u13cjdsPDcFOSNJeFBFa/KgVXR5kOfTdiN3ft1uMAq" crossorigin="anonymous">
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.38/dist/katex.min.js" integrity="sha384-H6s1ZrH2CKpFpqR680poRdStIRJGXty7fSkxAcIfxwl9iu6A4BOPtTk7vQ58Ovio" crossorigin="anonymous"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.38/dist/contrib/auto-render.min.js" integrity="sha384-bjyGPfbij8/NDKJhSGZNP/khQVgtHUE5exjm4Ydllo42FwIgYsdLO2lXGmRBf5Mz" crossorigin="anonymous"></script>


</head>
<body>
<div class="content"><div id="editor" class="pell"/></div>
<script>
    var __DEV__ = !!${window.__DEV__};
    var _ = (function (exports) {
        var anchorNode, focusNode, anchorOffset, focusOffset, _focusCollapse = false, cNode, undoRedo = false, selectionLocked = false;
        var _log = console.log;
        var placeholderColor = '${placeholderColor}';
        var _randomID = 99;
        var generateId = function (){
            return "auto_" + (++ _randomID);
        }

        var body = document.body, docEle = document.documentElement;
        var defaultParagraphSeparatorString = 'defaultParagraphSeparator';
        var formatBlock = 'formatBlock';
        var editor = null, editorFoucs = false, o_height = 0, compositionStatus = 0, paragraphStatus = 0, enterStatus = 0;
        function addEventListener(parent, type, listener) {
            return parent.addEventListener(type, listener);
        };
        function appendChild(parent, child) {
            return parent.appendChild(child);
        };
        function createElement(tag) {
            return document.createElement(tag);
        };
        function queryCommandEnabled(command) {
            return document.queryCommandEnabled(command);
        }
        function queryCommandState(command) {
            return document.queryCommandState(command);
        };
        function queryCommandValue(command) {
            return document.queryCommandValue(command);
        };
        function query(command){
            return document.querySelector(command);
        }
        function querys(command){
            return document.querySelectorAll(command);
        }

        function exec(command) {
            var value = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
            return document.execCommand(command, false, value);
        };

        function asyncExec(command){
            var args = Array.prototype.slice.call(arguments);
            setTimeout(function(){
                exec.apply(null, args);
            }, 0);
        }

        function _postMessage(data){
            exports.window.postMessage(JSON.stringify(data));
        }
        function postAction(data, force = false){
            (editor.content.contentEditable === 'true' || force) && _postMessage(data);
        };

        exports.isRN && (
            console.log = function (){
                var data = Array.prototype.slice.call(arguments);
                __DEV__ && _log.apply(null, data);
                __DEV__ && postAction({type: 'LOG', data});
            }
        )

        function formatParagraph(async){
            (async ? asyncExec: exec)(formatBlock, '<' + editor.paragraphSeparator + '>' );
        }

        function getNodeByClass(node, className){
            return node ? (node.nodeType === Node.ELEMENT_NODE && node.classList.contains(className)? node : getNodeByClass(node.parentNode, className)): node;
        }

        function getNodeByName(node, name){
            return node? (node.nodeType === Node.ELEMENT_NODE && node.nodeName === name? node: getNodeByName(node.parentNode, name)): node;
        }

        function setCollapse(node){
            var selection = window.getSelection();
            selection.selectAllChildren(node);
            selection.collapseToEnd();
        }

        function checkboxNode(node){
            return getNodeByClass(node, 'x-todo');
        }

        function execCheckboxList (node, html){
            var html = createCheckbox(node ? node.innerHTML: '');
            var HTML = "<ol class='x-todo'><li>"+ html +"</li></ol>"
            var foNode;
            if (node){
                node.innerHTML = HTML;
                foNode = node.firstChild;
            } else {
                exec("insertHTML", HTML);
            }

            foNode && setTimeout(function (){
                setCollapse(foNode);
            });
        }

        var _checkboxFlag = 0; // 1 = add checkbox; 2 = cancel checkbox
        function cancelCheckboxList(box){
            _checkboxFlag = 2;
            exec("insertOrderedList");
            setCollapse(box);
        }

        function createCheckbox(end){
            var html = '<span contenteditable="false" class="x-todo-box"><input type="checkbox"></span>';
            if (end && typeof end !== 'boolean'){
                html += end;
            } else if(end !== false){
                html += "<br/>"
            }
            return html;
        }

        function insertCheckbox (node){
            var li = getNodeByName(node, 'LI');
            li.insertBefore(document.createRange().createContextualFragment(createCheckbox(false)), li.firstChild);
            setCollapse(node);
        }

        function getCheckbox (node){
            return getNodeByClass(node, "x-todo-box");
        }

        function saveSelection(){
            if (selectionLocked) return;
            var sel = window.getSelection();
            anchorNode = sel.anchorNode;
            anchorOffset = sel.anchorOffset;
            focusNode = sel.focusNode;
            focusOffset = sel.focusOffset;
        }

        function insertElement(el) {
            if (el) {
                var sel = document.getSelection();
                var mustFormat = false;
                if (sel.anchorNode && sel.anchorNode.innerHTML === '<br>') {
                    sel.anchorNode.innerHTML = '';
                } else if (!sel.anchorNode || sel.anchorNode === editor.content) {
                    mustFormat = true;
                }
                var range = sel.getRangeAt(0);
                range.deleteContents();
                range.insertNode(el);
                range.setStartAfter(el);
                range.setEndAfter(el);
                sel.removeAllRanges();
                sel.addRange(range);
                if (mustFormat){
                    formatParagraph();
                }
                selectionLocked = false;
                saveSelection();
                editor.settings.onChange();
                setTimeout(() => {
                    Actions.UPDATE_HEIGHT();
                }, ${ui.insertElementTimeout});
            }
        }

        function focusCurrent(){
            editor.content.focus();
            try {
                var selection = window.getSelection();
                if (anchorNode){
                    if (anchorNode !== selection.anchorNode && !selection.containsNode(anchorNode)){
                        _focusCollapse = true;
                        selection.collapse(anchorNode, anchorOffset);
                    }
                } else if(${firstFocusEnd} && !_focusCollapse ){
                    _focusCollapse = true;
                    selection.selectAllChildren(editor.content);
                    selection.collapseToEnd();
                }
            } catch(e){
                console.log(e)
            } finally {
                for (var t=0; t < 5; t=t+2) {
                    setTimeout(() => {
                        Actions.UPDATE_HEIGHT();
                    }, t * ${ui.updateHeightTimeout});
                }
            }
        }

        var _keyDown = false;
        function handleChange (event){
            var node = anchorNode;
            Actions.UPDATE_HEIGHT();
            if (_keyDown){
                if(_checkboxFlag === 1 && checkboxNode(node)){
                    _checkboxFlag = 0;
                    var sib = node.previousSibling;
                    if (!sib || sib.childNodes.length > 1){
                        insertCheckbox(node);
                    }
                } else if(_checkboxFlag === 2){
                    _checkboxFlag = 0;
                    var sp = createElement(editor.paragraphSeparator);
                    var br = createElement('br');
                    sp.appendChild(br);
                    setTimeout(function (){
                        if (!node.classList.contains("x-todo-box")){
                            node = node.parentNode.previousSibling;
                        }
                        node.parentNode.replaceChild(sp, node);
                        setCollapse(sp);
                    });
                }
            }
        }

        function adjustNestedElements() {
            // adjust ul/ol if we use p separator
            // since nesting is not valid for p
            if (editor.paragraphSeparator == 'p') {
                var selection = window.getSelection();

                let lists = document.querySelectorAll("ol, ul");
                for (let i = 0; i < lists.length; i++) {
                    let ele = lists[i];
                    let parentNode = ele.parentNode;
                    if (parentNode.tagName === 'P' && parentNode.lastChild === parentNode.firstChild) {
                        parentNode.insertAdjacentElement('beforebegin', ele);
                        parentNode.remove()
                    }
                }
                selection.collapse(anchorNode, anchorOffset);
            }
        }

        function detectImageErrors() {
            if (!window.imageErrorStyle) {
                    var head = document.getElementsByTagName('head')[0];
                    window.imageErrorStyle = document.createElement('style');
                    window.imageErrorStyle.setAttribute('type', 'text/css');
                    head.appendChild(window.imageErrorStyle);
                    window.imageErrorStyle.setAttribute('id', 'imageErrorStyle');
                }
                document.querySelectorAll('img').forEach(function(img){
                    img.addEventListener('error', function(){
                        window.imageErrorStyle.appendChild(document.createTextNode('img[src="'+ img.getAttribute('src') +'"]{ width: 100%; aspect-ratio: auto 16/10; background-image: url(${imagePlaceholder}); background-position: center; background-repeat: no-repeat; background-size: contain; background-color: ${theme.palette.grey.pearl} }'));
                    });
                })
        }

        // Medias are adapted to the screen of the device (size, no controls, no touch): their original attributes are kept,
        // so that the medias are saved as they were.
        var formattedMediaSelector = 'img,video,iframe';
        var formattedMediaAttributes = ['autoplay', 'controls', 'height', 'poster', 'style', 'tabindex', 'width'];
        var originalMediaAttributes = new WeakMap();
        function keepOriginalAttributes(media){
            if (originalMediaAttributes.has(media)) return;
            originalMediaAttributes.set(media, formattedMediaAttributes.map(function (name){ return media.getAttribute(name); }));
        }
        function restoreOriginalAttributes(media, copiedMedia){
            var values = originalMediaAttributes.get(media);
            if (!values) return;
            formattedMediaAttributes.forEach(function (name, index){
                if (values[index] === null) copiedMedia.removeAttribute(name);
                else copiedMedia.setAttribute(name, values[index]);
            });
        }
        var h5pBlockSelector = ${JSON.stringify(H5P_BLOCK_SELECTOR)};
        var h5pMediaSelector = 'img,video,audio,iframe,input,' + h5pBlockSelector;
        // H5P activities are not editable: a line is added after each of them,
        // so that the caret can always be placed there. These lines only exist in the editor and aren't saved.
        var h5pLines = new WeakSet();
        function isH5PBlock(node){
            return !!node && node.nodeType === 1 && node.matches(h5pBlockSelector);
        }
        function isEmptyH5PLine(node){
            return !!node && h5pLines.has(node) && node.textContent.replace(/\\u200B/g, '').trim() === '' && !node.querySelector(h5pMediaSelector);
        }
        function hasTextLineBefore(block){
            var previous = block.previousElementSibling;
            return !!previous && !previous.matches(h5pMediaSelector) && !previous.querySelector(h5pMediaSelector);
        }
        function createH5PLine(){
            var line = createElement('p');
            appendChild(line, createElement('br'));
            h5pLines.add(line);
            return line;
        }
        function addH5PLines(){
            editor.content.querySelectorAll(h5pBlockSelector).forEach(function (block){
                block.after(createH5PLine());
                // Needed by the native deletion: see handleH5PDeletion
                if (!hasTextLineBefore(block)) block.before(createH5PLine());
            });
        }
        function getContentHtml(){
            var medias = Array.from(editor.content.querySelectorAll(formattedMediaSelector));
            var lines = Array.from(editor.content.querySelectorAll('p'));
            if (!medias.length && !lines.some(isEmptyH5PLine)) return editor.content.innerHTML;
            // Changed in a copy, so that the display and the caret do not change.
            // The copy belongs to an inactive document, so that its medias are not loaded again.
            var copy = document.implementation.createHTMLDocument('').importNode(editor.content, true);
            var copiedMedias = copy.querySelectorAll(formattedMediaSelector);
            var copiedLines = copy.querySelectorAll('p');
            medias.forEach(function (media, index){ restoreOriginalAttributes(media, copiedMedias[index]); });
            lines.forEach(function (line, index){ if (isEmptyH5PLine(line)) copiedLines[index].remove(); });
            return copy.innerHTML;
        }

        var Actions = {
            bold: { state: function() { return queryCommandState('bold'); }, result: function() { return exec('bold'); }},
            italic: { state: function() { return queryCommandState('italic'); }, result: function() { return exec('italic'); }},
            underline: { state: function() { return queryCommandState('underline'); }, result: function() { return exec('underline'); }},
            strikeThrough: { state: function() { return queryCommandState('strikeThrough'); }, result: function() { return exec('strikeThrough'); }},
            subscript: { state: function() { return queryCommandState('subscript'); }, result: function() { return exec('subscript'); }},
            superscript: { state: function() { return queryCommandState('superscript'); }, result: function() { return exec('superscript'); }},
            heading1: { state: function() { return queryCommandValue(formatBlock) === 'h1'; }, result: function() { return exec(formatBlock, '<h1>'); }},
            heading2: { state: function() { return queryCommandValue(formatBlock) === 'h2'; }, result: function() { return exec(formatBlock, '<h2>'); }},
            heading3: { state: function() { return queryCommandValue(formatBlock) === 'h3'; }, result: function() { return exec(formatBlock, '<h3>'); }},
            heading4: { state: function() { return queryCommandValue(formatBlock) === 'h4'; }, result: function() { return exec(formatBlock, '<h4>'); }},
            heading5: { state: function() { return queryCommandValue(formatBlock) === 'h5'; }, result: function() { return exec(formatBlock, '<h5>'); }},
            heading6: { state: function() { return queryCommandValue(formatBlock) === 'h6'; }, result: function() { return exec(formatBlock, '<h6>'); }},
            paragraph: { state: function() { return queryCommandValue(formatBlock) === 'p'; }, result: function() { return exec(formatBlock, '<p>'); }},
            quote: { result: function() { return exec(formatBlock, '<blockquote>'); }},
            removeFormat: { result: function() { return exec('removeFormat'); }},
            orderedList: {
                state: function() { return !checkboxNode(window.getSelection().anchorNode) && queryCommandState('insertOrderedList'); },
                result: function() {
                    if (!!checkboxNode(window.getSelection().anchorNode)) return;

                    let flag = exec('insertOrderedList');
                    adjustNestedElements();
                    return flag;
                }
            },
            unorderedList: {
                state: function() { return queryCommandState('insertUnorderedList');},
                result: function() {
                    if (!!checkboxNode(window.getSelection().anchorNode)) return;

                    let flag =  exec('insertUnorderedList');
                    adjustNestedElements();
                    return flag;
                }
            },
            code: { result: function(type) {
                var flag = exec(formatBlock, '<pre>');
                var node = anchorNode.nodeName === "PRE" ? anchorNode: anchorNode.parentNode;
                if (node.nodeName === 'PRE'){
                    type && node.setAttribute("type", type);
                    node.innerHTML = "<code type='"+(type || '') +"'>" + node.innerHTML + "</code>";
                    // var br = createElement("br");
                    // node.parentNode.insertBefore(br, node.nextSibling);
                    setTimeout(function (){
                        setCollapse(node.firstChild);
                    });
                }
                return flag;
             }},
            line: { result: function() { return exec('insertHorizontalRule'); }},
            redo: { state: function() { return queryCommandEnabled('redo'); }, result: function() { undoRedo = true; return exec('redo'); }},
            undo: { state: function() { return queryCommandEnabled('undo'); }, result: function() { undoRedo = true; return exec('undo'); }},
            selection: { state: function() {
                if (undoRedo) {undoRedo = false; return false;}
                return window.getSelection().type === 'Range'; }
            },
            indent: { result: function() { return exec('indent'); }},
            outdent: { result: function() { return exec('outdent'); }},
            outdent: { result: function() { return exec('outdent'); }},
            justifyCenter: {  state: function() { return queryCommandState('justifyCenter'); }, result: function() { return exec('justifyCenter'); }},
            justifyLeft: { state: function() { return queryCommandState('justifyLeft'); }, result: function() { return exec('justifyLeft'); }},
            justifyRight: { state: function() { return queryCommandState('justifyRight'); }, result: function() { return exec('justifyRight'); }},
            justifyFull: { state: function() { return queryCommandState('justifyFull'); }, result: function() { return exec('justifyFull'); }},
            hiliteColor: {  state: function() { return queryCommandValue('backColor'); }, result: function(color) { return exec('backColor', color); }},
            foreColor: { state: function() { return queryCommandValue('foreColor'); }, result: function(color) { return exec('foreColor', color); }},
            fontSize: { state: function() { return queryCommandValue('fontSize'); }, result: function(size) { return exec('fontSize', size); }},
            fontName: { result: function(name) { return exec('fontName', name); }},
            html: {
                result: function(html) {
                    if (html) {
                        var el = document.createElement("div");
                        el.innerHTML = html;
                        insertElement(el);
                    }
                }
            },
            text: { result: function (text){ text && exec('insertText', text); }},
            checkboxList: {
                state: function(){return checkboxNode(window.getSelection().anchorNode)},
                result: function() {
                    if (queryCommandState('insertOrderedList')) return;
                    var pNode;
                    if (anchorNode){
                        pNode = anchorNode.parentNode;
                        if (anchorNode === editor.content) pNode = null;
                    }

                    if (anchorNode === editor.content || queryCommandValue(formatBlock) === ''){
                        formatParagraph();
                    }
                    var box = checkboxNode(anchorNode);
                    if (!!box){
                        cancelCheckboxList(box.parentNode);
                    } else {
                        !queryCommandState('insertOrderedList') && execCheckboxList(pNode);
                    }
                }
            },
            content: {
                setDisable: function(dis){ this.blur(); editor.content.contentEditable = !dis},
                setHtml: function(html) {
                    editor.content.innerHTML = html;
                    addH5PLines();
                    Actions.content.init();
                    detectImageErrors();

                    renderMathInElement(document.body, {
                      delimiters: [
                          {left: '$$', right: '$$', display: true},
                          {left: '$', right: '$', display: false},
                      ],
                      throwOnError : false
                    });
                },
                setCookie: function(cookie) {
                    if (cookie) {
                        document.cookie=cookie;
                        true;
                    }
                },
                getHtml: function() { return getContentHtml(); },
                blur: function() {
                    editor.content.blur();
                },
                focus: function() {
                    focusCurrent();
                },
                lock: function() {
                    selectionLocked = true;
                },
                unlock: function() {
                    selectionLocked = false;
                },
                finalize: function() {
                    Actions.FORMAT_AUDIOS();
                    Actions.FORMAT_IMAGES();
                    Actions.FORMAT_VIDEOS();
                    Actions.GET_MEDIAS_URLS();
                    Actions.GET_LINKS_URLS();
                    for (var t=0; t < 5; t=t+2) {
                        setTimeout(() => {
                            Actions.UPDATE_HEIGHT();
                        }, t * ${ui.updateHeightTimeout});
                    }
                },
                postHtml: function (){ postAction({type: 'CONTENT_HTML_RESPONSE', data: getContentHtml()}); },
                setPlaceholder: function(placeholder){ editor.content.setAttribute("placeholder", placeholder) },
                setContentStyle: function(styles) {
                    styles = styles || {};
                    var bgColor = styles.backgroundColor, color = styles.color, pColor = styles.placeholderColor;
                    if (bgColor && bgColor !== body.style.backgroundColor) body.style.backgroundColor = bgColor;
                    if (color && color !== editor.content.style.color) editor.content.style.color = color;
                    if (pColor && pColor !== placeholderColor){
                        var rule1="[placeholder]:empty:before {content:attr(placeholder);color:"+pColor+";}";
                        var rule2="[placeholder]:empty:focus:before{content:attr(placeholder);color:"+pColor+";}";
                        try {
                            document.styleSheets[1].deleteRule(0);document.styleSheets[1].deleteRule(0);
                            document.styleSheets[1].insertRule(rule1); document.styleSheets[1].insertRule(rule2);
                            placeholderColor = pColor;
                        } catch (e){
                            console.log("set placeholderColor error!")
                        }
                    }
                },
                commandDOM: function (command){
                    try {new Function("$", command)(exports.document.querySelector.bind(exports.document))} catch(e){console.log(e.message)};
                },
                command: function (command){
                    try {new Function("$", command)(exports.document)} catch(e){console.log(e.message)};
                },
                init: function() {
                    Actions.FORMAT_AUDIOS();
                    Actions.FORMAT_IMAGES();
                    Actions.FORMAT_VIDEOS();
                    Actions.GET_MEDIAS_URLS();
                    Actions.GET_LINKS_URLS();
                    for (var t=0; t <= 10; t=t+2) {
                        setTimeout(() => {
                            Actions.UPDATE_HEIGHT();
                        }, t * ${ui.updateHeightTimeout});
                    }
                }
            },

            init: function (){
                if (${useContainer}){
                    Actions.UPDATE_HEIGHT();
                } else {
                    // react-native-webview There is a bug in the body and html height setting of a certain version of 100%
                    // body.style.height = docEle.clientHeight + 'px';
                }
            },

            UPDATE_HEIGHT: function() {
                if (!${useContainer}) return;
                // var height = Math.max(docEle.scrollHeight, body.scrollHeight);
                var height = editor.content.scrollHeight;
                if (o_height !== height){
                    setTimeout(() => {
                        _postMessage({type: 'OFFSET_HEIGHT', data: o_height = height});
                        Actions.UPDATE_OFFSET_Y();
                    });
                }
            },

            UPDATE_OFFSET_Y: function (){
                if (!${useContainer}) return;
                var node = anchorNode || window.getSelection().anchorNode;
                var sel = window.getSelection();
                if (node){
                    var siblingOffset = (node.nextSibling && node.nextSibling.offsetTop) || (node.previousSibling && node.previousSibling.offsetTop)
                    var rectOffset = null;
                    if (sel.rangeCount > 0) {
                        var range = sel.getRangeAt(0);
                        var rect = range.getClientRects()[0];
                        rectOffset = rect ? rect.y : null;
                    }
                    var offsetY = node.offsetTop || siblingOffset || rectOffset || node.parentNode.offsetTop;
                    if (offsetY){
                        _postMessage({type: 'OFFSET_Y', data: offsetY});
                    }
                }
            },

            FORMAT_AUDIOS: function() {
                var audios = document.getElementsByTagName('audios');
                for (var i = 0; i < audios.length; i++) {
                    const audio = audio[i];
                    video.autoplay = false;
                    video.controls = false;
                }
            },

            FORMAT_IMAGES: function() {
                var images = document.getElementsByTagName('img');
                for (var i = 0; i < images.length; i++) {
                    var img = images[i];
                    keepOriginalAttributes(img);
                    img.setAttribute('width', ${ui.image.width});
                    img.setAttribute('height', ${ui.image.height});
                    setTimeout(() => { Actions.UPDATE_HEIGHT(); }, ${ui.insertElementTimeout});
                }
            },

            FORMAT_VIDEOS: function() {
                const width = ${UI_SIZES.screen.width - UI_SIZES.spacing.medium * 2};
                var videos = document.getElementsByTagName('video');
                for (var i = 0; i < videos.length; i++) {
                    const video = videos[i];
                    keepOriginalAttributes(video);
                    const videoSrc = video.getAttribute('src');
                    const videoRes = video.getAttribute('data-video-resolution');
                    video.autoplay = false;
                    video.controls = false;
                    video.style.backgroundColor = '#000';
                    video.style.width = width + 'px';
                    video.style.height = width * 10 / 16 + 'px';
                    video.poster = '${pfUrl}'+videoSrc+'?thumbnail='+videoRes;
                    setTimeout(() => { Actions.UPDATE_HEIGHT(); });
                }
                var iframes = document.getElementsByTagName('iframe');
                for (var i = 0; i < iframes.length; i++) {
                    const iframe = iframes[i];
                    keepOriginalAttributes(iframe);
                    iframe.setAttribute('tabindex', '-1');
                    iframe.style.pointerEvents = 'none';
                    iframe.style.width = width + 'px';
                    iframe.style.height = width * 10 / 16 + 'px';
                    setTimeout(() => { Actions.UPDATE_HEIGHT(); }, ${ui.insertElementTimeout});
                }
            },

            GET_MEDIAS_URLS: function() {
                const medias = [];
                const allElements = document.querySelectorAll('*');
                allElements.forEach((el, index) => {
                    const tagName = el.tagName.toLowerCase();
                    if (tagName === 'audio') {
                        const src = el.src || el.currentSrc;
                        if (src) {
                            medias.push({
                                mime: 'audio/*',
                                src: src,
                                type: 'audio'
                            });
                        }
                        el.querySelectorAll('source').forEach(source => {
                            if (source.src) {
                                medias.push({
                                    mime: 'audio/*',
                                    src: source.src,
                                    type: 'audio'
                                });
                            }
                        });
                    }
                    if (tagName === 'embed') {
                        const src = el.src;
                        if (src) {
                            medias.push({
                                src: src,
                                type: 'embed'
                            });
                        }
                    } /*
                    if (tagName === 'iframe') {
                        const src = el.src;
                        if (src) {
                            medias.push({
                                src: src,
                                type: 'iframe'
                            });
                        }
                    } */
                    if (tagName === 'img') {
                        const src = el.src || el.currentSrc;
                        if (src && !src.startsWith('data:')) {
                            medias.push({
                                name: el.title,
                                mime: 'image/*',
                                src: src,
                                type: 'image'
                            });
                        }

                    }
                    if (tagName === 'video') {
                        const src = el.src || el.currentSrc;
                        if (src) {
                            const videoRes = el.getAttribute('data-video-resolution');
                            medias.push({
                                mime: 'video/*',
                                poster: videoRes ? (src + '?thumbnail=' + videoRes) : undefined,
                                src: src,
                                type: 'video'
                            });
                        }
                        el.querySelectorAll('source').forEach(source => {
                            if (source.src) {
                                medias.push({
                                    mime: 'video/*',
                                    src: source.src,
                                    type: 'video'
                                });
                            }
                        });
                    }
                    if (tagName === 'a') {
                        const contentType = el.getAttribute('data-content-type');
                        if (contentType && contentType === 'application/pdf') {
                            const href = el.getAttribute('href');
                            if (href) {
                                medias.push({
                                    name: el.name,
                                    mime: 'application/pdf',
                                    src: href,
                                    type: 'attachment'
                                });
                            }
                        } else if (contentType && contentType.startsWith('image/')) {
                            const href = el.getAttribute('href');
                            if (href) {
                                medias.push({
                                    name: el.name,
                                    mime: 'image/*',
                                    src: href,
                                    type: 'image'
                                });
                            }
                        } else if (contentType && contentType.startsWith('video/')) {
                            const href = el.getAttribute('href');
                            if (href) {
                                medias.push({
                                    name: el.name,
                                    mime: 'video/*',
                                    poster: href + '?thumbnail=' + ${UI_SIZES.elements.videoThumbnail},
                                    src: href,
                                    type: 'video'
                                });
                            }
                        } else if (contentType && contentType.startsWith('audio/')) {
                            const href = el.getAttribute('href');
                            if (href) {
                                medias.push({
                                    name: el.name,
                                    mime: 'audio/*',
                                    src: href,
                                    type: 'audio'
                                });
                            }
                        } else if (contentType) {
                            const href = el.getAttribute('href');
                            if (href) {
                                medias.push({
                                    name: el.name,
                                    src: href,
                                    type: 'attachment'
                                });
                            }
                        }
                    }
                });
                postAction({type: 'MEDIAS_URLS', data: medias}, true);
            },

            GET_LINKS_URLS: function() {
                var links = document.getElementsByTagName('a');
                var linksUrls = [];
                for (var l = 0; l < links.length; l++) {
                   const contentType = links[l].getAttribute('data-content-type');
                    if (contentType !== 'application/pdf') {
                        linksUrls.push(links[l].getAttribute('href'));
                    }
                }
                var iframes = document.getElementsByTagName('iframe');
                for (var i = 0; i < iframes.length; i++) {
                    const src = iframes[i].getAttribute('src');
                    if (src) {
                        linksUrls.push(src);
                    }
                }
                postAction({type: 'LINKS_URLS', data: linksUrls}, true);
            },

        };

        var init = function init(settings) {

            var paragraphSeparator = settings[defaultParagraphSeparatorString];
            var content = settings.element.content = createElement('div');
            content.id = 'content';
            content.contentEditable = true;
            content.spellcheck = false;
            content.autofocus = ${initialFocus};
            content.enterKeyHint = '${enterKeyHint}';
            content.autocapitalize = '${autoCapitalize}';
            content.autocorrect = ${autoCorrect};
            content.autocomplete = 'off';
            content.className = "pell-content";
            content.oninput = function (_ref) {
                // var firstChild = _ref.target.firstChild;
                if ((anchorNode === void 0 || anchorNode === content) && queryCommandValue(formatBlock) === ''){
                    if ( !compositionStatus ){
                        formatParagraph(true);
                        paragraphStatus = 0;
                    } else {
                        paragraphStatus = 1;
                    }
                } else if (content.innerHTML === '<br>'){
                    content.innerHTML = '';
                } else if (enterStatus && queryCommandValue(formatBlock) === 'blockquote') {
                    formatParagraph();
                }

                saveSelection();
                handleChange(_ref);
                settings.onChange();
                ${inputListener} && postAction({type: "ON_INPUT", data: {inputType: _ref.inputType, data: _ref.data}});
            };
            appendChild(settings.element, content);

            if (settings.styleWithCSS) exec('styleWithCSS');
            exec(defaultParagraphSeparatorString, paragraphSeparator);

            var actionsHandler = [];
            for (var k in Actions){
                if (typeof Actions[k] === 'object' && Actions[k].state){
                    actionsHandler[k] = Actions[k]
                }
            }

            function handler() {
                var activeTools = [];
                for(var k in actionsHandler){
                    const state =  Actions[k].state();
                    if ( state ){
                        activeTools.push(typeof state === "boolean" ? k : {type: k, value: Actions[k].state()});
                    }
                }
                setTimeout(() => {postAction({type: 'SELECTION_CHANGE', data: activeTools});}, 0);
            };

            var _handleStateDT = null;
            function handleState(){
                clearTimeout(_handleStateDT);
                _handleStateDT = setTimeout(function (){
                    handler();
                    saveSelection();
                }, 50);
            }

            function handleSelecting(event){
                event.stopPropagation();
                handleState();
            }

            function postKeyAction(event, type){
                postAction({type: type, data: {keyCode: event.keyCode, key: event.key}});
            }
            function handleKeyup(event){
                enterStatus = 0;
                _keyDown = false;
                if (event.keyCode === 8) handleSelecting (event);
                ${keyUpListener} && postKeyAction(event, "CONTENT_KEYUP")
            }
            function handleKeydown(event){
                _keyDown = true;
                 handleState();
                if (event.key === 'Enter'){
                    enterStatus = 1; // set enter true
                    var box;
                    var block = queryCommandValue(formatBlock);
                    if (anchorNode.innerHTML === '<br>' && anchorNode.parentNode !== editor.content){
                        // setCollapse(editor.content);
                    } else if (queryCommandState('insertOrderedList') && !!(box = checkboxNode(anchorNode))){
                        var node = anchorNode && anchorNode.childNodes[1];
                        if (node && node.nodeName === 'BR'){
                            cancelCheckboxList(box.parentNode);
                            event.preventDefault();
                        } else{
                            // add checkbox
                            _checkboxFlag = 1;
                        }
                    }
                    if (block === 'pre' && anchorNode.innerHTML === '<br>'){
                        // code end enter new line (Unfinished)
                        if (!anchorNode.nextSibling){
                            event.preventDefault();
                            var node = anchorNode.parentNode;
                            var br = createElement("br");
                            node.parentNode.insertBefore(br, node.nextSibling);
                            setTimeout(function (){
                                setCollapse(br);
                            });
                        }
                    }
                }
                ${keyDownListener} && postKeyAction(event, "CONTENT_KEYDOWN");
            }
            function handleFocus (){
                editorFoucs = true;
                setTimeout(function (){
                    Actions.UPDATE_OFFSET_Y();
                });
                postAction({type: 'CONTENT_FOCUSED'});
            }
            function handleBlur (){
                editorFoucs = false;
                postAction({type: 'SELECTION_CHANGE', data: []});
                postAction({type: 'CONTENT_BLUR'});
            }
            function handleClickElement(event, ele){
                // _postMessage({type: 'LOG', data: ['TOUCH', ele.nodeName, JSON.stringify(ele)]});
                if (ele.nodeName === 'INPUT' && ele.type === 'checkbox'){
                    // Set whether the checkbox is selected by default
                    if (ele.checked) ele.setAttribute('checked', '');
                    else ele.removeAttribute('checked');
                    return false;
                } else if (ele.nodeType === 1 && ele.closest(h5pBlockSelector)) {
                    return false;
                } else if (ele.nodeName === 'A' && ele.getAttribute('href')) {
                    const contentType = ele.getAttribute('data-content-type');
                    if (contentType) {
                        postAction({type: 'MEDIA_TOUCHED', data: ele.getAttribute('href')}, true);
                    } else {
                        postAction({type: 'LINK_TOUCHED', data: ele.getAttribute('href')}, true);
                    }
                    return false;
                } else if (ele.getAttribute('class') === 'audio-wrapper') {
                    var audioSrc = ele.querySelector('audio').getAttribute('src');
                    postAction({type: 'MEDIA_TOUCHED', data: audioSrc}, true);
                    return false;
                } else if (ele.classList.contains('iframe-wrapper')) {
                    const iframe = ele.querySelector('iframe[src]');
                    if (iframe) {
                        postAction({ type: 'LINK_TOUCHED', data: iframe.getAttribute('src') }, true);
                        return false;
                    }
                } else if (ele.nodeName === 'IMG' && ele.getAttribute('src') && ele.getAttribute('class') !== 'play-button') {
                    postAction({type: 'MEDIA_TOUCHED', data: ele.getAttribute('src')}, true);
                    return false;
                } else if (ele.nodeName === 'VIDEO' && ele.getAttribute('src')) {
                    postAction({type: 'MEDIA_TOUCHED', data: ele.getAttribute('src')}, true);
                    return false;
                }
                return true;
            }
            // The native deletion next to an H5P activity can remove several blocks at once.
            // Deletion is handled here to remove one block at a time.
            function getTopLevelNode(node){
                while (node && node.parentNode !== content) node = node.parentNode;
                return node;
            }
            function isRangeEmpty(range){
                return range.toString() === '' && !range.cloneContents().querySelector(h5pMediaSelector);
            }
            function isCaretAtBlockEdge(block, range, backward){
                var edgeRange = document.createRange();
                if (backward){
                    edgeRange.setStart(block, 0);
                    edgeRange.setEnd(range.startContainer, range.startOffset);
                } else {
                    edgeRange.setStart(range.endContainer, range.endOffset);
                    edgeRange.setEnd(block, block.childNodes.length);
                }
                return isRangeEmpty(edgeRange);
            }
            function getH5PBlockToDelete(backward){
                var selection = window.getSelection();
                if (!selection.rangeCount) return null;
                var range = selection.getRangeAt(0);
                var container = range.startContainer;
                var containerElement = container.nodeType === 1 ? container : container.parentElement;
                var parentBlock = containerElement && containerElement.closest(h5pBlockSelector);
                if (parentBlock) return parentBlock;
                if (!range.collapsed) return null;
                if (container === content){
                    var sibling = content.childNodes[backward ? range.startOffset - 1 : range.startOffset];
                    return isH5PBlock(sibling) ? sibling : null;
                }
                var block = getTopLevelNode(container);
                if (!block) return null;
                var neighbour = backward ? block.previousSibling : block.nextSibling;
                if (!isH5PBlock(neighbour)) return null;
                return isCaretAtBlockEdge(block, range, backward) ? neighbour : null;
            }
            function handleH5PDeletion(event){
                if (event.inputType !== 'deleteContentBackward' && event.inputType !== 'deleteContentForward') return;
                var h5pBlock = getH5PBlockToDelete(event.inputType === 'deleteContentBackward');
                if (!h5pBlock) return;
                event.preventDefault();
                var nextNode = h5pBlock.nextSibling;
                var selection = window.getSelection();
                var range = document.createRange();
                range.selectNode(h5pBlock);
                selection.removeAllRanges();
                selection.addRange(range);
                // Native command: can be undone, and sends the input event.
                // Not 'delete': on iOS, it also removes the next activity or video when the line before the block is empty.
                // Without a text line before the block, it does nothing or removes the next blocks too.
                if (hasTextLineBefore(h5pBlock)) exec('forwardDelete');
                if (!h5pBlock.isConnected) return;
                // Limit: this removal cannot be undone.
                h5pBlock.remove();
                if (nextNode){
                    range.setStart(nextNode, 0);
                    range.collapse(true);
                    selection.removeAllRanges();
                    selection.addRange(range);
                }
                content.dispatchEvent(new InputEvent('input', {bubbles: true, inputType: event.inputType}));
            }
            function handleClick(event){
              let ele = event.target;
              let continueBubbling = true;
              do {
                continueBubbling = handleClickElement(event, ele);
                ele = ele.parentNode;
              } while (continueBubbling && ele && ele !== editor.content);
            }
            addEventListener(content, 'touchcancel', handleSelecting);
            addEventListener(content, 'mouseup', handleSelecting);
            addEventListener(content, 'touchend', handleSelecting);
            addEventListener(document, 'selectionchange', handleSelecting);
            addEventListener(content, 'keyup', handleKeyup);
            addEventListener(content, 'click', handleClick);
            addEventListener(content, 'keydown', handleKeydown);
            addEventListener(content, 'blur', handleBlur);
            addEventListener(content, 'focus', handleFocus);
            addEventListener(content, 'beforeinput', handleH5PDeletion);
            addEventListener(content, 'paste', function (e) {
                // get text representation of clipboard
                var text = (e.originalEvent || e).clipboardData.getData('text/plain');

                ${pasteListener} && postAction({type: 'CONTENT_PASTED', data: text});
                if (${pasteAsPlainText}) {
                    // cancel paste
                    e.preventDefault();
                    // insert text manually
                    exec("insertText", text);
                }
            });
            addEventListener(content, 'compositionstart', function(event){
                if(${useComposition}){
                    compositionStatus = 1;
                }
            })
            addEventListener(content, 'compositionend', function (event){
                if(${useComposition}){
                    compositionStatus = 0;
                    paragraphStatus && formatParagraph(true);
                }
            })

            var message = function (event){
                var msgData = JSON.parse(event.data), action = Actions[msgData.type];
                if (action ){
                    if ( action[msgData.name]){
                        var flag = msgData.name === 'result';
                        // insert image or link need current focus
                        flag && focusCurrent();
                        action[msgData.name](msgData.data, msgData.options);
                        flag && handleState();
                    } else {
                        action(msgData.data, msgData.options);
                    }
                }
            };
            document.addEventListener("message", message , false);
            window.addEventListener("message", message , false);
            document.addEventListener('mouseup', function (event) {
                event.preventDefault();
                Actions.content.focus();
                handleSelecting(event);
            });
            return {content, paragraphSeparator: paragraphSeparator, settings};
        };

        var _handleCTime = null;
        editor = init({
            element: document.getElementById('editor'),
            defaultParagraphSeparator: '${defaultParagraphSeparator}',
            styleWithCSS: ${styleWithCSS},
            onChange: function (){
                clearTimeout(_handleCTime);
                _handleCTime = setTimeout(function(){
                    var html = Actions.content.getHtml();
                    postAction({type: 'CONTENT_CHANGE', data: html});
                }, 50);
            }
        })
        return {
            sendEvent: function (type, data){
                event.preventDefault();
                event.stopPropagation();
                var id = event.currentTarget.id;
                if ( !id ) event.currentTarget.id = id = generateId();
                _postMessage({type, id, data});
            }
        }
    })({
        window: window.ReactNativeWebView || window.parent,
        isRN: !!window.ReactNativeWebView ,
        document: document
    });
</script>
</body>
</html>
`;
}

const HTML = createHTML();
export { createHTML, HTML, initEditor };
