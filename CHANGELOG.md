# Changelog

## [0.6.9](https://github.com/arlequins/beat-sst-aws/compare/v0.6.8...v0.6.9) (2026-12-26)


### Bug Fixes

* **deps:** address dependency security alerts ([#75](https://github.com/arlequins/beat-sst-aws/issues/75)) ([cf812a1](https://github.com/arlequins/beat-sst-aws/commit/cf812a1e8f576119183f8958b9698c924f4f0a53))

## [0.6.8](https://github.com/arlequins/beat-sst-aws/compare/v0.6.7...v0.6.8) (2026-10-31)


### Bug Fixes

* **bootstrap:** preserve the existing budget start date ([#71](https://github.com/arlequins/beat-sst-aws/issues/71)) ([2ac7239](https://github.com/arlequins/beat-sst-aws/commit/2ac7239f2052e3ef0e6f045dea747cd4c3bc6c6b))
* **iam:** allow retirement of three obsolete Beat alarms ([#69](https://github.com/arlequins/beat-sst-aws/issues/69)) ([7068380](https://github.com/arlequins/beat-sst-aws/commit/7068380182fcea07a29130a7f008cf4052a17c64))
* **iam:** finish alarm retirement and enable recovery checks ([#72](https://github.com/arlequins/beat-sst-aws/issues/72)) ([199af5b](https://github.com/arlequins/beat-sst-aws/commit/199af5b358b2aa56b56e10fc38735ccc30ac5932))

## [0.6.7](https://github.com/arlequins/beat-sst-aws/compare/v0.6.6...v0.6.7) (2026-08-24)


### Bug Fixes

* **iam:** allow Bedrock deployment preflight ([#67](https://github.com/arlequins/beat-sst-aws/issues/67)) ([63ad5aa](https://github.com/arlequins/beat-sst-aws/commit/63ad5aa96b2bd5aa4b7c19b0385846e0358ba775))

## [0.6.6](https://github.com/arlequins/beat-sst-aws/compare/v0.6.5...v0.6.6) (2026-08-22)


### Bug Fixes

* **iam:** remove agent alarm cleanup permission ([#65](https://github.com/arlequins/beat-sst-aws/issues/65)) ([ca12bdc](https://github.com/arlequins/beat-sst-aws/commit/ca12bdce3eef43e54622ea22928bf9c8b693f1e1))

## [0.6.5](https://github.com/arlequins/beat-sst-aws/compare/v0.6.4...v0.6.5) (2026-08-22)


### Bug Fixes

* **iam:** clean up known agent alarms ([#63](https://github.com/arlequins/beat-sst-aws/issues/63)) ([17d8a58](https://github.com/arlequins/beat-sst-aws/commit/17d8a588e7054fe7b50e0ee521b42bd96bb3dc8c))

## [0.6.4](https://github.com/arlequins/beat-sst-aws/compare/v0.6.3...v0.6.4) (2026-08-22)


### Bug Fixes

* **iam:** allow regional alarm discovery ([#61](https://github.com/arlequins/beat-sst-aws/issues/61)) ([090edd6](https://github.com/arlequins/beat-sst-aws/commit/090edd68497e15efbde50657432488f3fb0119d5))

## [0.6.3](https://github.com/arlequins/beat-sst-aws/compare/v0.6.2...v0.6.3) (2026-08-22)


### Bug Fixes

* **iam:** authorize tagged alarm creation ([#59](https://github.com/arlequins/beat-sst-aws/issues/59)) ([f86e2bf](https://github.com/arlequins/beat-sst-aws/commit/f86e2bfd726577fce763473e07cc783378327aa4))

## [0.6.2](https://github.com/arlequins/beat-sst-aws/compare/v0.6.1...v0.6.2) (2026-08-22)


### Bug Fixes

* allow tagged agent alarm creation ([#57](https://github.com/arlequins/beat-sst-aws/issues/57)) ([a0c7e0c](https://github.com/arlequins/beat-sst-aws/commit/a0c7e0ca7a15388ddd60e5da48b571b4d1fec2e3))

## [0.6.1](https://github.com/arlequins/beat-sst-aws/compare/v0.6.0...v0.6.1) (2026-08-22)


### Bug Fixes

* allow agent async production resources ([#55](https://github.com/arlequins/beat-sst-aws/issues/55)) ([9169c7e](https://github.com/arlequins/beat-sst-aws/commit/9169c7eb40cf58f43875aed0526db0326a91e54b))

## [0.6.0](https://github.com/arlequins/beat-sst-aws/compare/v0.5.1...v0.6.0) (2026-08-14)


### Features

* add protected Google runtime secret sync ([#53](https://github.com/arlequins/beat-sst-aws/issues/53)) ([bea519a](https://github.com/arlequins/beat-sst-aws/commit/bea519a4fd0d76849d56150e39f2546be9d98c12))

## [0.5.1](https://github.com/arlequins/beat-sst-aws/compare/v0.5.0...v0.5.1) (2026-08-12)


### Bug Fixes

* align Agent production resource policy ([5730e36](https://github.com/arlequins/beat-sst-aws/commit/5730e3617a1ce8a324beca4b1fe423c0a8e49cd6))
* match Agent GitHub OIDC subject ([bf45a5b](https://github.com/arlequins/beat-sst-aws/commit/bf45a5b4f3c68387dbec5fe50e10acbfaaeec9b1))
* match Beat Agent GitHub OIDC subject ([bf45a5b](https://github.com/arlequins/beat-sst-aws/commit/bf45a5b4f3c68387dbec5fe50e10acbfaaeec9b1))
* scope Agent SST passphrase parameter ([b2d3b67](https://github.com/arlequins/beat-sst-aws/commit/b2d3b670b350eb04fa6f78353d5e72783c6b0f9d))
* scope Beat Agent queue creation by name ([127fba1](https://github.com/arlequins/beat-sst-aws/commit/127fba1c2dfad9c6d80a50dffc368cfa322282fa))

## [0.5.0](https://github.com/arlequins/beat-sst-aws/compare/v0.4.1...v0.5.0) (2026-08-12)


### Features

* add Beat Agent production deployment role ([aeeec8c](https://github.com/arlequins/beat-sst-aws/commit/aeeec8c8f6cb97f0dad22a71352341860bdfedb5))

## [0.4.1](https://github.com/arlequins/beat-sst-aws/compare/v0.4.0...v0.4.1) (2026-08-12)


### Bug Fixes

* allow SST home-region bootstrap reads ([#40](https://github.com/arlequins/beat-sst-aws/issues/40)) ([47e46b9](https://github.com/arlequins/beat-sst-aws/commit/47e46b9b3054bc07c5b28a3ead5f2e7d3edaf0ee))

## [0.4.0](https://github.com/arlequins/beat-sst-aws/compare/v0.3.14...v0.4.0) (2026-08-11)


### Features

* scope production web static site deployment ([#36](https://github.com/arlequins/beat-sst-aws/issues/36)) ([94cff51](https://github.com/arlequins/beat-sst-aws/commit/94cff5156500678c711689c5eff5d4251a7ddb22))


### Bug Fixes

* allow SST static site CloudFront creation ([#37](https://github.com/arlequins/beat-sst-aws/issues/37)) ([8376ce5](https://github.com/arlequins/beat-sst-aws/commit/8376ce55c174e33b19f81bd6068592a0ed7c3cee))
* allow static site key value store management ([#38](https://github.com/arlequins/beat-sst-aws/issues/38)) ([85fc417](https://github.com/arlequins/beat-sst-aws/commit/85fc417f4febeb73cff1aa27058c0fc36d5b0797))
* allow static site key value store retries ([#39](https://github.com/arlequins/beat-sst-aws/issues/39)) ([03a9ddd](https://github.com/arlequins/beat-sst-aws/commit/03a9dddc8e4cee3524002740684f1fefd1d755ea))
* allow web SST passphrase initialization ([#34](https://github.com/arlequins/beat-sst-aws/issues/34)) ([2b88f69](https://github.com/arlequins/beat-sst-aws/commit/2b88f69310dc762e3212bb916485cac0f3a209f9))

## [0.3.14](https://github.com/arlequins/beat-sst-aws/compare/v0.3.13...v0.3.14) (2026-08-11)


### Bug Fixes

* allow production Lambda log diagnostics ([#32](https://github.com/arlequins/beat-sst-aws/issues/32)) ([c4fe4fc](https://github.com/arlequins/beat-sst-aws/commit/c4fe4fc09faace4a8adfcce28297d80a855f5bfb))

## [0.3.13](https://github.com/arlequins/beat-sst-aws/compare/v0.3.12...v0.3.13) (2026-08-10)


### Bug Fixes

* allow reviewed Lambda code signing reads ([#30](https://github.com/arlequins/beat-sst-aws/issues/30)) ([b93c3b5](https://github.com/arlequins/beat-sst-aws/commit/b93c3b5d708aee4e11213ab17a2a4d7e51193a8c))

## [0.3.12](https://github.com/arlequins/beat-sst-aws/compare/v0.3.11...v0.3.12) (2026-08-10)


### Bug Fixes

* allow reviewed Lambda version reads ([#28](https://github.com/arlequins/beat-sst-aws/issues/28)) ([6be81bc](https://github.com/arlequins/beat-sst-aws/commit/6be81bcb1aa14b0d2bf80a990b29bbfd2edd24f2))

## [0.3.11](https://github.com/arlequins/beat-sst-aws/compare/v0.3.10...v0.3.11) (2026-08-10)


### Bug Fixes

* allow reviewed S3 bucket read path ([#26](https://github.com/arlequins/beat-sst-aws/issues/26)) ([5fa8494](https://github.com/arlequins/beat-sst-aws/commit/5fa849489db61db6751b811c168475aeea310d23))

## [0.3.10](https://github.com/arlequins/beat-sst-aws/compare/v0.3.9...v0.3.10) (2026-08-09)


### Bug Fixes

* allow reviewed S3 tag and payment reads ([#24](https://github.com/arlequins/beat-sst-aws/issues/24)) ([984ae64](https://github.com/arlequins/beat-sst-aws/commit/984ae6454e501e3e94441aa86297b61a8add8552))

## [0.3.9](https://github.com/arlequins/beat-sst-aws/compare/v0.3.8...v0.3.9) (2026-08-09)


### Bug Fixes

* allow reviewed S3 provider operations ([#22](https://github.com/arlequins/beat-sst-aws/issues/22)) ([fdd430d](https://github.com/arlequins/beat-sst-aws/commit/fdd430debaa7ff4f05dba301f763ff0e9b17f5d0))

## [0.3.8](https://github.com/arlequins/beat-sst-aws/compare/v0.3.7...v0.3.8) (2026-08-09)


### Bug Fixes

* allow API bucket website reads ([#20](https://github.com/arlequins/beat-sst-aws/issues/20)) ([ccd2815](https://github.com/arlequins/beat-sst-aws/commit/ccd28158479a25259c63d853bf0605b3b83a5d30))

## [0.3.7](https://github.com/arlequins/beat-sst-aws/compare/v0.3.6...v0.3.7) (2026-08-09)


### Bug Fixes

* bootstrap CloudWatch alarm prerequisites ([#18](https://github.com/arlequins/beat-sst-aws/issues/18)) ([a65af4f](https://github.com/arlequins/beat-sst-aws/commit/a65af4f3bb64ede42b9bba02833aa3a34672b511))

## [0.3.6](https://github.com/arlequins/beat-sst-aws/compare/v0.3.5...v0.3.6) (2026-08-09)


### Bug Fixes

* allow API bucket existence checks ([#16](https://github.com/arlequins/beat-sst-aws/issues/16)) ([bfba391](https://github.com/arlequins/beat-sst-aws/commit/bfba39142092f182ebc77fc4e8d87577c8282d68))

## [0.3.5](https://github.com/arlequins/beat-sst-aws/compare/v0.3.4...v0.3.5) (2026-08-09)


### Bug Fixes

* grant reviewed API production deployment ([#14](https://github.com/arlequins/beat-sst-aws/issues/14)) ([ba8a006](https://github.com/arlequins/beat-sst-aws/commit/ba8a0066913f95f01be97e6eb5d2066052365e95))

## [0.3.4](https://github.com/arlequins/beat-sst-aws/compare/v0.3.3...v0.3.4) (2026-08-09)


### Bug Fixes

* grant SST state backend access ([#12](https://github.com/arlequins/beat-sst-aws/issues/12)) ([e664def](https://github.com/arlequins/beat-sst-aws/commit/e664def68634d052eaa7e5424b0a6bd196f38c9c))

## [0.3.3](https://github.com/arlequins/beat-sst-aws/compare/v0.3.2...v0.3.3) (2026-08-09)


### Bug Fixes

* allow initializing API passphrase ([#10](https://github.com/arlequins/beat-sst-aws/issues/10)) ([83d6d9c](https://github.com/arlequins/beat-sst-aws/commit/83d6d9ce17291c0ce5a072241028b80ab9d925be))

## [0.3.2](https://github.com/arlequins/beat-sst-aws/compare/v0.3.1...v0.3.2) (2026-08-09)


### Bug Fixes

* allow reading API passphrase metadata ([#8](https://github.com/arlequins/beat-sst-aws/issues/8)) ([99a48e2](https://github.com/arlequins/beat-sst-aws/commit/99a48e211a5e652c1bce8c1c45a7cda59e0c6da1))

## [0.3.1](https://github.com/arlequins/beat-sst-aws/compare/v0.3.0...v0.3.1) (2026-08-09)


### Bug Fixes

* allow reading SST bootstrap metadata ([#6](https://github.com/arlequins/beat-sst-aws/issues/6)) ([65d80b1](https://github.com/arlequins/beat-sst-aws/commit/65d80b1e20d422db741efe152ab4eb083f2dfc3f))

## [0.3.0](https://github.com/arlequins/beat-sst-aws/compare/v0.2.1...v0.3.0) (2026-08-09)


### Features

* initialize runtime secret through OIDC ([#4](https://github.com/arlequins/beat-sst-aws/issues/4)) ([c229357](https://github.com/arlequins/beat-sst-aws/commit/c229357d7e1318c30bb7cb2aa2e30a125d7225e6))

## [0.2.1](https://github.com/arlequins/beat-sst-aws/compare/v0.2.0...v0.2.1) (2026-08-09)


### Bug Fixes

* grant deployment role runtime secret access ([#2](https://github.com/arlequins/beat-sst-aws/issues/2)) ([5bf334a](https://github.com/arlequins/beat-sst-aws/commit/5bf334a9ea51c2e7b6d50c0294f67032f3f7e662))

## [0.2.0](https://github.com/arlequins/beat-sst-aws/compare/v0.1.0...v0.2.0) (2026-08-08)


### Features

* add Beat AWS account bootstrap ([d38b704](https://github.com/arlequins/beat-sst-aws/commit/d38b7048b5accbcc4e44a15e593af3d12fddb419))
* automate semantic releases ([94664ac](https://github.com/arlequins/beat-sst-aws/commit/94664ac6cd446856406ab0f094051097df1d9028))


### Bug Fixes

* adopt account baseline v0.5.1 ([6a6c0d2](https://github.com/arlequins/beat-sst-aws/commit/6a6c0d2b4afd58409ddff542cba6d1d3ffb92b9c))
* adopt account baseline v0.5.2 ([45aa320](https://github.com/arlequins/beat-sst-aws/commit/45aa320db529d14e240ec03a7f0dc80ca056729b))
* adopt account baseline v0.5.3 ([58f5e6f](https://github.com/arlequins/beat-sst-aws/commit/58f5e6f4c2a54b2e0d8535dafa5a6274b3c7cc4b))
* avoid reserved GitHub variable prefix ([a9db44b](https://github.com/arlequins/beat-sst-aws/commit/a9db44be85e595991f083d41ebc516eb4f1bed2a))
* pass production stage to SST ([d64f836](https://github.com/arlequins/beat-sst-aws/commit/d64f8368e0eb090b7cbb85cb2d09fffbf570bc87))
* read bootstrap configuration from secrets ([e4079c0](https://github.com/arlequins/beat-sst-aws/commit/e4079c0c3747c7103cb6bd22c72368c99ce00d7b))
* restrict production deployment subject ([9b43531](https://github.com/arlequins/beat-sst-aws/commit/9b43531b1d95606b5cfe331a3895534033ab78b6))
* reuse AWS cost anomaly monitor ([1177df9](https://github.com/arlequins/beat-sst-aws/commit/1177df9cd72ca0a9889512a8a690d351a236c679))
