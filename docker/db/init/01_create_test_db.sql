SELECT 'CREATE DATABASE cmc_hub_test OWNER cmc_user'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'cmc_hub_test')\gexec

GRANT ALL PRIVILEGES ON DATABASE cmc_hub_test TO cmc_user;
