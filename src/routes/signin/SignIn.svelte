<script>
	import { Card, GoogleSignIn } from '@dimm-city/ui';
</script>

<div class="signin-container">
	<div class="signin-content">
		<div class="logo-section">
			<img src="/d20-150.png" alt="Dream Console Logo" class="logo-dice" />
			<h1 class="app-title">Dream Console</h1>
			<p class="tagline">Solo RPG Adventures</p>
		</div>

		<Card title="Sign In Required" headingLevel={2}>
			<p class="subtitle">Sign in with Google to access your games and save your progress.</p>

			<!-- The default action of +page.server.js: Google, then back to the games -->
			<form method="POST">
				<input type="hidden" name="redirectTo" value="/" />
				<GoogleSignIn type="submit" scheme="light" />
			</form>

			<p class="privacy-notice">
				By signing in, you agree to our use of cookies for authentication. Your data is secure and
				we only access your basic profile information.
			</p>
		</Card>
	</div>
</div>

<style>
	:global(body) {
		overflow: hidden;
	}

	.signin-container {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		padding: var(--dc-space-xl);
	}

	.signin-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--dc-space-2xl);
		max-width: 500px;
		width: 100%;
	}

	.logo-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--dc-space-md);
		text-align: center;
	}

	.logo-dice {
		width: 120px;
		height: auto;
	}

	.app-title {
		margin: 0;
		font: var(--dc-type-title);
		letter-spacing: var(--dc-type-title-tracking);
		text-transform: var(--dc-type-title-case);
		color: var(--dc-text-title);
	}

	.tagline {
		margin: 0;
		font: var(--dc-type-lead);
		color: var(--dc-link);
	}

	.subtitle {
		margin: 0 0 var(--dc-space-xl) 0;
		font: var(--dc-type-body);
		color: var(--dc-text-body);
	}

	.privacy-notice {
		margin: var(--dc-space-lg) 0 0 0;
		font: var(--dc-type-small);
		color: var(--dc-text-muted);
	}

	/* The art hides in forced colours */
	@media (forced-colors: active) {
		.logo-dice {
			display: none;
		}
	}

	@media (max-width: 600px) {
		.signin-container {
			padding: var(--dc-space-lg);
		}

		.logo-dice {
			width: 80px;
		}
	}
</style>
