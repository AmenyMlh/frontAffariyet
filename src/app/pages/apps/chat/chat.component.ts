import {
  Component, Input, OnChanges, Output, EventEmitter, SimpleChanges
} from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ChatService } from 'src/app/core/services/chat.service';
import { PropertyService } from 'src/app/core/services/property.service';
import { UserService } from 'src/app/core/services/user.service';
import { getUserIdFromToken } from 'src/app/core/utils/jwt-helper';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent implements OnChanges {
  @Input() propertyId!: number;
  @Input() agencyName: string = '';
  @Output() closeChat = new EventEmitter<void>();

  chatRoom: any;
  messages: any[] = [];
  messageText = '';

  senderId: number = getUserIdFromToken();
  senderType: 'CLIENT' | 'AGENCY' = 'CLIENT';

  clientName: string = '';
  agencyUserName: string = '';
  currentUserName: string = '';

  constructor(
    private chatService: ChatService,
    private propertyService: PropertyService,
    private userService: UserService,
    private toastr: ToastrService
  ) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['propertyId'] && this.propertyId) {
      this.initChat();
    }
  }

  initChat() {
  this.propertyService.getPropertyById(this.propertyId).subscribe({
    next: (property) => {
      const agencyId = property.agencyId;
      if (this.senderId === agencyId) {
        this.senderType = 'AGENCY';
        this.chatService.getRoomByPropertyAndAgency(this.propertyId, agencyId).subscribe({
          next: (room) => {
            const clientId = room!.clientId;
            this.createOrLoadRoom(this.propertyId, clientId, agencyId);
          },
          error: err => this.toastr.error('Erreur récupération room agence', 'Erreur')
        });
      } else {
        this.senderType = 'CLIENT';
        this.createOrLoadRoom(this.propertyId, this.senderId, agencyId);
      }
    },
    error: err => this.toastr.error('Erreur récupération propriété', 'Erreur')
  });
}

createOrLoadRoom(propertyId: number, clientId: number, agencyId: number) {
  this.chatService.createOrGetRoom(propertyId, clientId, agencyId).subscribe({
    next: (room) => {
      this.chatRoom = room;
      this.loadMessages();
      this.loadUserNames(clientId, agencyId);
    },
    error: (err) => this.toastr.error('Erreur récupération/création room', 'Erreur')
  });
}

loadMessages() {
  if (!this.chatRoom?.id) return;
  this.chatService.getMessages(this.chatRoom.id).subscribe({
    next: (messages) => {
      this.messages = messages;
    },
    error: (err) => this.toastr.error('Erreur lors du chargement des messages', 'Erreur')
  });
}

loadUserNames(clientId: number, agencyId: number) {
  this.chatService.getUserNames(clientId,agencyId).subscribe({
    next: user => {
      this.clientName = `${user.clientName}` || 'Client inconnu';
      this.agencyUserName = `${user.agencyName}` || 'Agence inconnue';
    },
    error: err => {
      this.toastr.error('Erreur chargement noms utilisateurs', 'Erreur');
      this.clientName = 'Client inconnu';
      this.agencyUserName = 'Agence inconnue';
    }
  });
}

sendMessage() {
  if (!this.messageText.trim() || !this.chatRoom?.id) return;

  const message = {
    roomId: this.chatRoom.id,
    senderId: this.senderId,
    senderType: this.senderType,
    content: this.messageText
  };

  this.chatService.sendMessage(message).subscribe({
    next: () => {
      this.messageText = '';
      this.loadMessages();
    },
    error: (err) => this.toastr.error('Erreur lors de l’envoi du message', 'Erreur')
  });
}


  close() {
    this.closeChat.emit();
  }
}
