<script lang="ts">
	import { getState, setSensorType, setSpiSensorType, setI2cSensorType, setPwmSensorMode } from '$lib/stores/generator.svelte.ts';
	import type { SensorType, SpiSensorType, I2cSensorType } from '$lib/types';

	const s = $derived(getState());

	const sensorOptions: { id: SensorType; label: string; title: string }[] = [
		{ id: 'nones', label: 'None (open-loop)', title: 'No position sensor. Only open-loop control is possible (no FOC).' },
		{ id: 'encoder', label: 'Encoder (ABI/ABZ)', title: 'Quadrature encoder with A/B channels (and optional index). A and B must be interrupt-capable pins.' },
		{ id: 'halleffect', label: 'Hall effect (ABC/UVW)', title: 'Three Hall effect sensors (A, B, C) used for commutation.' }
	];

	function handleSensorChange(type: SensorType | null) {
		setSensorType(s.sensorType === type ? null : type);
	}
</script>

<h2 class="section-title">
	<a href="https://docs.simplefoc.com/sensors" target="_blank" rel="noopener noreferrer">
		What angle / position sensor are you using?
		<img src="images/paperclip.svg" alt="link" class="paperclip">
	</a>
</h2>

<div>
	<div class="buttons">
		{#each sensorOptions as { id, label, title }}
			<span class="field-pair" title={title}><input type="radio" id={id} name="sensor" checked={s.sensorType === id} onclick={() => handleSensorChange(id)}> <label for={id} title={title}>{label}</label></span>
		{/each}
		<br><br>

		<!-- SPI -->
		<span class="field-pair" title="SPI magnetic angle sensor (e.g. AS5048, AS5147, MA730)."><input type="radio" id="spi" name="sensor" checked={s.sensorType === 'spi'} onclick={() => handleSensorChange('spi')}> <label for="spi">Magnetic SPI</label> <select id="spiselector" value={s.spiSensorType} onchange={(e) => setSpiSensorType((e.target as HTMLSelectElement).value as SpiSensorType)} title="Choose a known sensor to use its preconfigured SPI settings, or Other to enter the values manually.">
			<option value="other">Other</option>
			<option value="as5147">AS5147</option>
			<option value="ma730">MA730</option>
		</select></span>

		<!-- I2C -->
		<span class="field-pair" title="I2C magnetic angle sensor (e.g. AS5600, AS5048)."><input type="radio" id="i2c" name="sensor" checked={s.sensorType === 'i2c'} onclick={() => handleSensorChange('i2c')}> <label for="i2c">Magnetic I2C</label> <select id="i2cselector" value={s.i2cSensorType} onchange={(e) => setI2cSensorType((e.target as HTMLSelectElement).value as I2cSensorType)} title="Choose a known sensor to use its preconfigured I2C settings, or Other to enter the values manually.">
			<option value="other">Other</option>
			<option value="as5600">AS5600</option>
			<option value="as5048">AS5048</option>
		</select></span>

		<span class="field-pair" title="Analog-output magnetic sensor (e.g. AS5600 in analog mode)."><input type="radio" id="analog" name="sensor" checked={s.sensorType === 'analog'} onclick={() => handleSensorChange('analog')}> <label for="analog">Magnetic analog</label></span>

		<span class="field-pair" title="PWM-output magnetic sensor (e.g. AS5048A in PWM mode)."><input type="radio" id="pwm" name="sensor" checked={s.sensorType === 'pwm'} onclick={() => handleSensorChange('pwm')}> <label for="pwm">Magnetic PWM</label></span>

		{#if s.sensorType === 'pwm'}
			<div style="margin-top: 8px;">
				<span class="field-pair" title="Blocking: the PWM pulse is measured inside loopFOC() (simple, slightly less accurate). Interrupting: the pulse is measured by a pin-change interrupt (more accurate timing)."><input type="radio" id="blocking" name="pwmtype" checked={s.pwmSensorMode === 'blocking'} onclick={() => setPwmSensorMode('blocking')}> <label for="blocking">Blocking</label></span>

				<span class="field-pair" title="Blocking: the PWM pulse is measured inside loopFOC() (simple, slightly less accurate). Interrupting: the pulse is measured by a pin-change interrupt (more accurate timing)."><input type="radio" id="interrupting" name="pwmtype" checked={s.pwmSensorMode === 'interrupting'} onclick={() => setPwmSensorMode('interrupting')}> <label for="interrupting">Interrupting</label></span>
			</div>
		{/if}
	</div>

	<div class="settings">
		<!-- Encoder -->
		{#if s.sensorType === 'encoder'}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to encoder channel A. Must support hardware interrupts."><label for="a">Channel A pin:</label> <input type="text" id="a" bind:value={s.encA}></span>
					<span class="field-pair" title="Microcontroller pin connected to encoder channel B. Must support hardware interrupts."><label for="b">Channel B pin:</label> <input type="text" id="b" bind:value={s.encB}></span>
					<span class="field-pair" title="Optional encoder index (Z) pin. When set, the index pulse is searched during initFOC()."><label for="i">(Index pin):</label> <input type="text" id="i" bind:value={s.encI}></span>
				</div>
				<div class="space">
					<span class="field-pair" title="Pulses per revolution (ppr) of the encoder. SimpleFOC converts it to cpr = ppr × 4 (quadrature). For an encoder labelled in CPR, enter cpr / 4."><label for="ppr">Pulses per revolution (ppr = cpr / 4):</label> <input type="text" id="ppr" bind:value={s.ppr}></span>
				</div>
			</div>
		{/if}

		<!-- Hall effect -->
		{#if s.sensorType === 'halleffect'}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to Hall sensor A. Must support hardware interrupts."><label for="halla">Hall A pin:</label> <input type="text" id="halla" bind:value={s.hallA}></span>
					<span class="field-pair" title="Microcontroller pin connected to Hall sensor B. Must support hardware interrupts."><label for="hallb">Hall B pin:</label> <input type="text" id="hallb" bind:value={s.hallB}></span>
					<span class="field-pair" title="Microcontroller pin connected to Hall sensor C. Must support hardware interrupts."><label for="hallc">Hall C pin:</label> <input type="text" id="hallc" bind:value={s.hallC}></span>
				</div>
				<div class="space">
					<span class="field-pair" title="Number of pole pairs of the motor (e.g. 7 for a gimbal motor, 15 for a hoverboard motor). Used to compute the electrical angle from the Hall sectors."><label for="hallpolepairs">Pole pairs:</label> <input type="text" id="hallpolepairs" bind:value={s.hallPolePairs}></span>
				</div>
			</div>
		{/if}

		<!-- SPI generic -->
		{#if s.sensorType === 'spi' && s.spiSensorType === 'other'}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to the SPI chip-select (CS) pin of the sensor."><label for="cs">Chip select pin:</label> <input type="text" id="cs" bind:value={s.cs}></span>
					<span class="field-pair" title="Angle resolution of the sensor in bits, e.g. 14 for AS5048/AS5147/MA730."><label for="resspi">Resolution:</label> <input type="text" id="resspi" bind:value={s.resSpi}></span>
					<span class="field-pair" title="Angle register to read. Typically 0x3FFF for most SPI magnetic sensors."><label for="spireg">(Angle / position register (default 0x3FFF)):</label> <input type="text" id="spireg" bind:value={s.spiReg}></span>
				</div>
			</div>
		{/if}

		<!-- SPI AS5147 -->
		{#if s.sensorType === 'spi' && s.spiSensorType === 'as5147'}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to the SPI chip-select (CS) pin of the AS5147."><label for="csas5147">Chip select pin:</label> <input type="text" id="csas5147" bind:value={s.csAs5147}></span>
				</div>
			</div>
		{/if}

		<!-- SPI MA730 -->
		{#if s.sensorType === 'spi' && s.spiSensorType === 'ma730'}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to the SPI chip-select (CS) pin of the MA730."><label for="csma730">Chip select pin:</label> <input type="text" id="csma730" bind:value={s.csMa730}></span>
				</div>
			</div>
		{/if}

		<!-- I2C generic -->
		{#if s.sensorType === 'i2c' && s.i2cSensorType === 'other'}
			<div>
								<div class="space">
					<span class="field-pair" title="I2C address of the sensor (7-bit), e.g. 0x36 for AS5600."><label for="adress">I2C address:</label> <input type="text" id="adress" bind:value={s.address}></span>
					<span class="field-pair" title="Angle resolution of the sensor in bits, e.g. 12 for AS5600."><label for="resi2c">Resolution:</label> <input type="text" id="resi2c" bind:value={s.resI2c}></span>
				</div>
				<div class="space">
					<span class="field-pair" title="MSB register from which the angle is read, e.g. 0x0C for AS5600."><label for="i2creg">Angle register:</label> <input type="text" id="i2creg" bind:value={s.i2cReg}></span>
					<span class="field-pair" title="Number of used bits in the MSB register, e.g. 8 for AS5600."><label for="msbreg">Number of used msb register bits:</label> <input type="text" id="msbreg" bind:value={s.msbReg}></span>
				</div>
			</div>
		{/if}

		<!-- Analog -->
		{#if s.sensorType === 'analog'}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller analog input pin connected to the sensor output."><label for="analogpin">Analog pin:</label> <input type="text" id="analogpin" bind:value={s.analogPin}></span>
					<span class="field-pair" title="Smallest raw ADC reading of the sensor (required). Measure it, e.g. 14 for AS5600 on a 10-bit Arduino."><label for="min">Minimum:</label> <input type="text" id="min" bind:value={s.minVal}></span>
					<span class="field-pair" title="Largest raw ADC reading of the sensor (required). Measure it, e.g. 1020 for AS5600 on a 10-bit Arduino."><label for="max">Maximum:</label> <input type="text" id="max" bind:value={s.maxVal}></span>
				</div>
			</div>
		{/if}

		<!-- PWM sensor -->
		{#if s.sensorType === 'pwm'}
			<div>
								<div class="space">
					<span class="field-pair" title="Microcontroller pin connected to the PWM output of the sensor."><label for="pwmpin">PWM pin:</label> <input type="text" id="pwmpin" bind:value={s.pwmPin}></span>
					<span class="field-pair" title="Smallest expected raw PWM reading (approx. pulse width in µs). Measure it; e.g. 29 for AS5048A."><label for="tmin">Minimum raw reading:</label> <input type="text" id="tmin" bind:value={s.tMin}></span>
					<span class="field-pair" title="Largest expected raw PWM reading (approx. pulse width in µs). Measure it; e.g. 971 for AS5048A."><label for="tmax">Maximum raw reading:</label> <input type="text" id="tmax" bind:value={s.tMax}></span>
				</div>
			</div>
		{/if}
	</div>
</div>
