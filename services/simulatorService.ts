
import { LaunchMonitorData, ShotLog } from "../types";

// Simulates a WebSocket connection to a local relay server that talks to Garmin API or Hardware
export class SimulatorService {
  private isConnected: boolean = false;
  private intervalId: any = null;
  private heartbeatId: any = null;
  
  public onData: ((data: LaunchMonitorData) => void) | null = null;
  public onStatusChange: ((status: 'connected' | 'disconnected' | 'searching') => void) | null = null;
  public onLatencyUpdate: ((ms: number) => void) | null = null;

  connect() {
    if (this.isConnected) return;
    
    if (this.onStatusChange) this.onStatusChange('searching');

    // Simulate Network Handshake latency (fast hardline)
    setTimeout(() => {
      this.isConnected = true;
      if (this.onStatusChange) this.onStatusChange('connected');
      
      // Start listening for "Shots"
      this.startMockStream();
      this.startHeartbeat();
    }, 1200);
  }

  disconnect() {
    this.isConnected = false;
    if (this.intervalId) clearInterval(this.intervalId);
    if (this.heartbeatId) clearInterval(this.heartbeatId);
    if (this.onStatusChange) this.onStatusChange('disconnected');
  }

  private startHeartbeat() {
      this.heartbeatId = setInterval(() => {
          if (!this.isConnected) return;
          // Simulate ultra-low latency ping (0-2ms) to show robustness
          const ping = Math.floor(Math.random() * 2); 
          if (this.onLatencyUpdate) this.onLatencyUpdate(ping);
      }, 500);
  }

  // Simulates the Garmin device sending a shot packet every 8-15 seconds (as if user is hitting)
  private startMockStream() {
    this.intervalId = setInterval(() => {
        const shot = this.generateMockShot();
        if (this.onData) this.onData(shot);
    }, 10000); 
  }

  private generateMockShot(): LaunchMonitorData {
    // Randomized typical Driver numbers
    const clubSpeed = 105 + (Math.random() * 10 - 5);
    const smashFactor = 1.45 + (Math.random() * 0.08 - 0.04);
    const ballSpeed = clubSpeed * smashFactor;
    const launchAngle = 10 + (Math.random() * 6 - 3);
    const spinRate = 2200 + (Math.random() * 1000 - 500);
    
    // Simple carry calc estimation
    const carryDistance = (ballSpeed * 1.75) + (launchAngle * 0.5) - (spinRate * 0.005);
    
    return {
        clubSpeed: Math.round(clubSpeed),
        ballSpeed: Math.round(ballSpeed),
        launchAngle: Number(launchAngle.toFixed(1)),
        spinRate: Math.round(spinRate),
        carryDistance: Math.round(carryDistance),
        totalDistance: Math.round(carryDistance + 20),
        offline: Number((Math.random() * 40 - 20).toFixed(1)),
        timestamp: Date.now()
    };
  }

  // Static method to simulate syncing manual data to the Garmin Cloud/App
  static async syncToGarminCloud(log: ShotLog): Promise<boolean> {
    console.log("Initiating Garmin Sync...", log);
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log("Garmin Sync Complete");
            resolve(true);
        }, 800); // Fast sync for premium feel
    });
  }
}
