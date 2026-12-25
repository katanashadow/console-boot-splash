local logger = require("logger")
local millennium = require("millennium")
local fs = require("fs")
local json = require("json")
local utils = require("utils")

local function get_plugin_dir()
    local backend_path = utils.get_backend_path()
    if not backend_path then
        return nil
    end
    return fs.parent_path(backend_path)
end

local function read_media_b64(path, kind, mime)
    local f = io.open(path, "rb")
    if not f then
        return json.encode({ ok = false, error = "failed to open media file" })
    end

    local data = f:read("*a")
    f:close()

    if not data or #data == 0 then
        return json.encode({ ok = false, error = "empty media file" })
    end

    return json.encode({
        ok = true,
        kind = kind,
        mime = mime,
        b64 = utils.base64_encode(data),
        bytes = #data
    })
end

local function resolve_console_dir(console_id)
    local safe_id = string.match(tostring(console_id or ""), "^[a-z0-9_-]+$")
    if not safe_id then
        return nil, nil, json.encode({ ok = false, error = "invalid console id" })
    end

    local plugin_dir = get_plugin_dir()
    if not plugin_dir then
        return nil, nil, json.encode({ ok = false, error = "plugin dir not found" })
    end

    return safe_id, plugin_dir, nil
end

function GetBootMedia(console_id)
    local safe_id, plugin_dir, err = resolve_console_dir(console_id)
    if err then return err end

    local webm_path = fs.join(plugin_dir, "assets", "video", safe_id .. ".webm")
    if fs.is_file(webm_path) then
        return read_media_b64(webm_path, "video", "video/webm")
    end

    local ogg_path = fs.join(plugin_dir, "assets", "audio", safe_id .. ".ogg")
    if fs.is_file(ogg_path) then
        return read_media_b64(ogg_path, "audio", "audio/ogg")
    end

    return json.encode({ ok = false, error = "media file missing" })
end

-- Backwards-compatible alias
function GetBootAudio(console_id)
    return GetBootMedia(console_id)
end

function GetHardwareAudio(console_id)
    local safe_id, plugin_dir, err = resolve_console_dir(console_id)
    if err then return err end

    local ogg_path = fs.join(plugin_dir, "assets", "hardware", safe_id .. ".ogg")
    if fs.is_file(ogg_path) then
        return read_media_b64(ogg_path, "audio", "audio/ogg")
    end

    return json.encode({ ok = false, error = "hardware audio file missing" })
end

local function on_load()
    logger:info("Console Boot Splash backend loaded (Millennium " .. tostring(millennium.version()) .. ")")
    millennium.ready()
end

local function on_frontend_loaded()
    logger:info("Console Boot Splash frontend loaded")
end

local function on_unload()
    logger:info("Console Boot Splash backend unloaded")
end

return {
    on_load = on_load,
    on_frontend_loaded = on_frontend_loaded,
    on_unload = on_unload,
    GetBootMedia = GetBootMedia,
    GetBootAudio = GetBootAudio,
    GetHardwareAudio = GetHardwareAudio,
}
