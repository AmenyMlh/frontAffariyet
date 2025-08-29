import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { EventService } from '../../core/services/event.service';
import { AuthService } from '../../core/services/auth.service';
import { AuthfakeauthenticationService } from '../../core/services/authfake.service';
import { TokenStorageService } from '../../core/services/token-storage.service';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { LanguageService } from '../../core/services/language.service';
import { TranslateService } from '@ngx-translate/core';

import { CartModel } from './topbar.model';
import { cartData } from './data';
import { WebSocketService } from 'src/app/core/services/WebSocket.service';
import { getUserEmailFromToken, getUserFirstNameFromToken, getUserIdFromToken, getUserRoleFromToken } from 'src/app/core/utils/jwt-helper';
import { NotificationService } from 'src/app/core/services/notifications.service';
import { NotificationResponse } from 'src/app/core/models/notification-response';
import { Notification } from 'src/app/core/models/notification.model';
import { ChatService } from 'src/app/core/services/chat.service';
import { User } from 'src/app/core/models/user.model';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent implements OnInit {
  element: any;
  mode: string | undefined;
  @Output() mobileMenuButtonClicked = new EventEmitter();

  cartData!: CartModel[];
  total = 0;
  cart_length: number = 0;
  flagvalue: any;
  valueset: any;
  countryName: any;
  cookieValue: any;
  userData: any;
  userId!: number;
  profilePictureUrl: string = '';
  userRole: string = '';
  userEmail: string | null = null;
  chatRooms: any[] = [];
   showChat: boolean = false;
   selectedPropertyId: number | null = null;
  selectedAgencyName: string = '' ;  
  openedChats: { propertyId: number, agencyName: string }[] = [];

  user: string = getUserFirstNameFromToken();

  unreadNotificationsCount = 0;
  notifications: NotificationResponse[] = [];

  constructor(
    private eventService: EventService,
    public languageService: LanguageService,
    private notificationService: NotificationService,
    public _cookiesService: CookieService,
    public translate: TranslateService,
    private authService: AuthService,
    private router: Router,
    private tokenStorageService: TokenStorageService,
    private webSocketService: WebSocketService,
    private userService: UserService,
    private chatService: ChatService
  ) {}

  ngOnInit(): void {
      const authToken = localStorage.getItem('authToken');
        if (authToken) {
          this.userEmail = getUserEmailFromToken() || null;
          this.userId = getUserIdFromToken();
    
          if (this.userEmail) {
            this.userService.getUserByEmail(this.userEmail).subscribe((user: User) => {
              this.profilePictureUrl = user.profilePicture || 'assets/images/user.png';
              
            });
          }
    
  }
    this.userData = this.tokenStorageService.getUser();

    if (this.userData && this.userData.id) {
      this.userId = this.userData.id;
    } else {
      console.error('User ID not found.');
      return;
    }
    this.loadNotifications();

    this.webSocketService.connect(this.userId.toString());
    this.webSocketService.getNotifications().subscribe((notification: NotificationResponse) => {
      this.notifications.unshift(notification);
      this.unreadNotificationsCount++;
      this.notificationService.updateUnreadCount(this.unreadNotificationsCount);
    });

    this.element = document.documentElement;

    // Langue (cookie)
    this.cookieValue = this._cookiesService.get('lang');
    const val = this.listLang.filter(x => x.lang === this.cookieValue);
    this.countryName = val.map(e => e.text).join('');
    this.flagvalue = val.length === 0 ? 'assets/images/flags/us.svg' : val.map(e => e.flag).join('');
     const userId = getUserIdFromToken();
  const userRole = getUserRoleFromToken();

  if (userRole === 'AGENCY') {
    this.chatService.getAgencyChatRooms(userId).subscribe({
      next: (rooms) => {
        this.chatRooms = rooms;
      }
    });
  } else if (userRole === 'INDIVIDUAL') {
    this.chatService.getClientChatRooms(userId).subscribe({
      next: (rooms) => {
        this.chatRooms = rooms;
      }
    });
  }
  }

  ngOnDestroy(): void {
    this.webSocketService.disconnect();
  }

  toggleMobileMenu(event: any) {
    document.querySelector('.hamburger-icon')?.classList.toggle('open');
    event.preventDefault();
    this.mobileMenuButtonClicked.emit();
  }

  viewFavoris() {
    this.router.navigate(['/home/pages/apps/favoris']);
  }
  openChatFromDropdown(room: any) {
  const alreadyOpened = this.openedChats.find(chat => chat.propertyId === room.propertyId);

  if (!alreadyOpened) {
    this.openedChats.push({
      propertyId: room.propertyId,
      agencyName: room.agencyName || 'Agence'
    });
  }
}

  listLang = [
    { text: 'English', flag: 'assets/images/flags/us.svg', lang: 'en' },
    { text: 'français', flag: 'assets/images/flags/french.svg', lang: 'fr' }
  ];

  setLanguage(text: string, lang: string, flag: string) {
    this.countryName = text;
    this.flagvalue = flag;
    this.cookieValue = lang;
    this.languageService.setLanguage(lang);
  }

  loadNotifications(): void {
    this.notificationService.getNotificationsByUser(this.userId, undefined, undefined, 0, 5)
      .subscribe({
        next: (page) => {
          this.notifications = page.content;
          const unread = this.notifications.filter(n => !n.seen).length;
          this.unreadNotificationsCount = unread;
          this.notificationService.updateUnreadCount(unread);
        },
        error: (err) => {
          console.error('Erreur lors du chargement des notifications', err);
        }
      });
  }
  onNotificationSelect(notification: NotificationResponse) {
  if (!notification.seen) {
    this.notificationService.markAsSeen(notification.id, this.userId).subscribe({
      next: () => {
        notification.seen = true;

        const unread = this.notifications.filter(n => !n.seen).length;
        this.unreadNotificationsCount = unread;
        this.notificationService.updateUnreadCount(unread);

        // ✅ Redirection après la mise à jour
        if (notification.url) {
          this.router.navigateByUrl(notification.url);
        }
      },
      error: err => {
        console.error('Erreur lors de la mise à jour de la notification', err);
      }
    });
  } else {
    // Si déjà vue, juste rediriger
    if (notification.url) {
      this.router.navigateByUrl(notification.url);
    }
  }
}



  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  oncheckboxchange(event: any) {}

  Search() {
    const searchOptions = document.getElementById("search-close-options") as HTMLElement;
    const dropdown = document.getElementById("search-dropdown") as HTMLElement;
    const input = document.getElementById("search-options") as HTMLInputElement;

    if (input.value.length > 0) {
      dropdown.classList.add("show");
      searchOptions.classList.remove("d-none");

      const notifyItems = document.getElementsByClassName("notify-item");
      Array.from(notifyItems).forEach((el: any) => {
        let text = el.querySelector("h6")?.innerText || el.querySelector("span")?.innerText || '';
        el.style.display = text.toLowerCase().includes(input.value.toLowerCase()) ? "block" : "none";
      });
    } else {
      dropdown.classList.remove("show");
      searchOptions.classList.add("d-none");
    }
  }

  closeBtn() {
    const searchOptions = document.getElementById("search-close-options") as HTMLElement;
    const dropdown = document.getElementById("search-dropdown") as HTMLElement;
    const input = document.getElementById("search-options") as HTMLInputElement;

    dropdown.classList.remove("show");
    searchOptions.classList.add("d-none");
    input.value = "";
  }
  updateChatIndices() {
  this.openedChats.forEach((chat, index) => {
    document.documentElement.style.setProperty(`--chat-index`, index.toString());
  });
}

  closeFloatingChat(propertyId: number) {
  this.openedChats = this.openedChats.filter(chat => chat.propertyId !== propertyId);
  this.updateChatIndices();
}

}
