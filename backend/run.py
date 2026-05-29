import os
from app import create_app
from app.config.config import config_map

env    = os.getenv("FLASK_ENV", "development")
config = config_map.get(env, config_map["default"])
app    = create_app(config)

if __name__ == "__main__":
    port  = int(os.getenv("PORT", 5000))
    debug = config.DEBUG
    # Disable reloader so port opens in the main process (required for Replit)
    app.run(host="0.0.0.0", port=port, debug=debug, use_reloader=False)
