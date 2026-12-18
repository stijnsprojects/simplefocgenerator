<script lang="ts">
	function handleSubmit(e: SubmitEvent) {
		// In the offline Windows app the form cannot post to Formspree.
		if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
			e.preventDefault();
			alert('Sending feedback needs an internet connection. Please use the online version at https://stijnsprojects.github.io/simplefocgenerator/ or open the feedback form in your browser.');
		}
	}
</script>

<div style="margin-top: 20px;">
	<form action="https://formspree.io/f/mqkjkarz" method="POST" onsubmit={handleSubmit}>
		<div style="margin-bottom: 8px;">
			Please leave your suggestion or the mistake you found here:
		</div>
		<textarea id="message" name="message" aria-label="Feedback message"></textarea>
				<button type="submit" class="send-btn">Send</button>
	</form>
</div>
