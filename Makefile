.PHONY: build up down restart logs sh clean

# Docker Compose のファイル名
DOCKER_COMPOSE_FILE := docker-compose.yaml
DOCKER_COMPOSE_TESTB := docker-compose.testb.yaml

SERVICE_NAME := virgo

# サービスの起動（バックグラウンド実行）
up:
	docker-compose -f $(DOCKER_COMPOSE_FILE) up -d

# サービスの停止
down:
	docker-compose -f $(DOCKER_COMPOSE_FILE) down
# キャッシュを無効化して再ビルド
rebuild:
	docker-compose -f $(DOCKER_COMPOSE_FILE) build --no-cache

# ボリュームを含めて完全に停止
clean:
	docker-compose -f $(DOCKER_COMPOSE_FILE) down -v

# ----------------------
# testbの設定を使いたい場合
# ----------------------
up-testb:
	docker-compose -f $(DOCKER_COMPOSE_TESTB) up -d
down-testb:
	docker-compose -f $(DOCKER_COMPOSE_TESTB) down
rebuild-testb:
	docker-compose -f $(DOCKER_COMPOSE_TESTB) build --no-cache
clean-testb:
	docker-compose -f $(DOCKER_COMPOSE_TESTB) down -v
